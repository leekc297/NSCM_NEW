import type { FlexGrid as FlexGridType } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { apiClient } from '@foundation/apis';
import { IcExchangeRate, IcGridColumnSetup } from '@foundation/assets';
import type { HotkeyConfig, PageProps, RawFlexGridColumnConfig } from '@foundation/models';
import { queryClient, useQuery } from '@foundation/query-client';
import type { EditTracker } from '@foundation/utils';
import { GridAction } from '@foundation/utils';
import {
  type ColumnLayoutRow,
  ColumnLayoutModal,
  MainTitle,
  saveTitleSet,
  SubTitle,
} from '@shared/components';
import { useTabBtnPermissions, useTabComboQueries, useTabProcQuery } from '@shared/hooks';
import { ProgressIndicator } from '@shared/lges';
import { useMessageStore, useSessionStore } from '@shared/stores';

import { ItemByDivisionModal, ProjectByDivisionModal } from '../../components';

import { ExchangeRateModal } from './components/modals/ExchangeRateModal';
import { PriceBatchInputModal } from './components/modals/PriceBatchInputModal';
import {
  SalesPriceRangeModal,
  type SalesPriceRangeRow,
} from './components/modals/SalesPriceRangeModal';
import { SalesPriceVersionModal } from './components/modals/SalesPriceVersionModal';
import { SalesFuturePrice01Form } from './components/SalesFuturePrice01Form';
import { SalesFuturePrice01Grid } from './components/SalesFuturePrice01Grid';
import { useSalesFuturePrice01Validation } from './hooks/useSalesFuturePrice01Validation';
import {
  ADMIN_SHEET_NAME,
  BUCKET_TYPE,
  DIVISION,
  MAIN_COLUMNS,
  MDL_GR_PRICE_ACTION,
  type MDL_GR_PRICE_PARAM_KEYS,
  MEASURE_4,
  MEASURE_FALLBACK_82,
  MENU_ID,
  MSG,
  SHEETS,
  SITE_EC_COMBO_ID,
  TITLESET_COLUMN_TYPE,
  TITLESET_SHEET,
} from './sales-future-price-01.constants';
import type { FuturePriceRow } from './sales-future-price-01.types';
import {
  buildExchangeRateMap,
  currencyCodesFromRateMap,
  type ExchangeRateRow,
  getExchangeRate,
  isExchangeTargetMeasure,
} from './salesPriceExchange';
import { normalizeVersionIds, useSalesFuturePrice01Store } from './useSalesFuturePrice01Store';
import {
  filterSearchableDivisions,
  RESET_BELOW_DIVISION,
  SEARCH_COMBO,
} from './utils/combo.util';
import { groupKeyOf, isEditableDivision, originalGroupKeyOf, toStr } from './utils/grid.util';
import {
  type PeriodAxisRow,
  periodBindingsOf,
  thisWeekMonday,
  weeklyDatesByMonthOf,
  yyyymmddOf,
} from './utils/period.util';
import { buildSiteEndCustomerMap } from './utils/salesPriceAutoMap';

// AS-IS DMF0020_SalesFuturePrice.cs (3,969줄 Forms.UIL/Master 정본) — 메인 화면
//   - 24 Event (Form_Load / clbDivisions_Change / btnExchangeRate_Click / btnSavePricePeriod_Click / ...)
//   - 18 PKG SP + 12 Common Lookup
//   - 71 메인 Validation + 12 POPUP Validation
//   - 9 Expression (SUM headers / 동적 컬럼 / 3단 머지 / Visible 분기 / EditFlag)
//   - 7 POPUP (Exchange/Price Batch/Version/Owner/ColumnTitleSet/Range/Template)
//   - 분석서: Doc/_analysis/domain_DM/screens/DMF0020_SalesFuturePrice/ (9 MD)
//   - 메타: To-be_v2_converted/08_Screen_Registration/registrations/03_DMF0020_Registration.sql (7-BLOCK)
//   - __asis-mapping__.md: 본 폴더 + Doc/_analysis 폴더 cross-ref
//
// 룰 25 §1.5.1 (Button 10대) — CRUD 6 + Aux 4:
//   F2 Edit / F5 Search / F7 Save / F8 Insert / F9 Delete / F12 Excel  (CRUD)
//   F3 Sort (자동) / F4 Filter (자동) / F6 Condition (false — 패널 없음) / F10 Reset (false)
// 룰 12 §11.7 — column meta 기반 cell coloring + popup cell
// 룰 12 §11.6 — HierarchicalMergeManager (SmartColMerge 동등, SalesFuturePrice01Grid 안 정의)

// 셀 값 → 문자열 (unknown 안전 변환 — no-base-to-string 회피, cascade 팝업 필터용)
const cellStr = (v: unknown): string =>
  typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '';

// measure 그룹 식별 키 · toStr · groupKeyOf 는 그리드 실시간 형제 환율 재계산과 공용 → utils/grid.util.

export const SalesFuturePrice01 = ({ tabId, title }: PageProps<MENU_ID>) => {
  const gridRef = useRef<FlexGridType<FuturePriceRow>>(null);
  const gridFilterRef = useRef<FlexGridFilter>(undefined);
  // F7 Save 편집행('U') 변경 셀 추적 — 공용 DataGrid 가 new EditTracker(grid) 초기화.
  //   FuturePriceRow 는 WijmoRowItem 제약 위반(index sig) → default generic.
  const editTrackerRef = useRef<EditTracker>(undefined);
  const setAlert = useMessageStore.getState().setAlert;
  const setToast = useMessageStore.getState().setToast;

  const sc = useSalesFuturePrice01Store(s => s.searchCondition);
  const filters = useSalesFuturePrice01Store(s => s.filters);
  const setFilter = useSalesFuturePrice01Store(s => s.setFilter);
  const clearFilters = useSalesFuturePrice01Store(s => s.clearFilters);
  const openSearchArea = useSalesFuturePrice01Store(s => s.openSearchArea);
  const setOpenSearchArea = useSalesFuturePrice01Store(s => s.setOpenSearchArea);
  const setSearchCondition = useSalesFuturePrice01Store(s => s.setSearchCondition);
  // ⭐ master hook §2.3 — Column/Measure 동적 fetch (admin SYS0004 UI Category Setup 변경 즉시 반영)
  const staticColumns = useSalesFuturePrice01Store(s => s.staticColumns);
  const originalStaticColumns = useSalesFuturePrice01Store(s => s.originalStaticColumns);
  const staticMeasures = useSalesFuturePrice01Store(s => s.staticMeasures);
  const fetchStaticColumns = useSalesFuturePrice01Store(s => s.fetchStaticColumns);
  // ⭐ Batch 팝업 컬럼('Sales Price Save All')을 부모에서 division 단위로 선-fetch → 모달 open 시 metaBatch 준비완료
  //   (open 마다 재fetch = 참조 churn → 그리드 깜박임 방지, 2026-07-07).
  const fetchBatchColumns = useSalesFuturePrice01Store(s => s.fetchBatchColumns);
  const fetchStaticMeasures = useSalesFuturePrice01Store(s => s.fetchStaticMeasures);
  const restoreSearchConditions = useSalesFuturePrice01Store(s => s.restoreSearchConditions);
  const applyColumnLayout = useSalesFuturePrice01Store(s => s.applyColumnLayout);
  const clearUserColumnLayout = useSalesFuturePrice01Store(s => s.clearUserColumnLayout);

  // ⭐ ColumnLayoutModal 행 변환 — 이 화면의 표시 게이트는 Grid 의 `visible` 이므로 display 는 보지 않는다
  //   (공용 toColumnLayoutSettings 는 visible/display 를 함께 보므로 여기선 쓰지 않는다).
  const toLayoutRows = useCallback(
    (cols: RawFlexGridColumnConfig[]): ColumnLayoutRow[] =>
      cols.map((c, i) => {
        const label = c.colLblNm ?? c.colNm;
        return {
          COLUMN_NAME: c.colNm,
          COLUMN_LABEL_NAME: label,
          USER_FLAG: c.visible === false ? 'N' : 'Y',
          SORT_ORDER_NO: i + 1,
          COL_WIDTH: c.colWth ?? 100,
          CELL_COLOR: c.cellColor ?? '',
          TEXT_COLOR: c.textColor ?? '',
          isKey: label.trim().endsWith('*'),
        };
      }),
    []
  );
  // 재진입 복원 = 현재 grid 상태(개인화 반영본) / Default 원복 = admin 메타 원본.
  const columnLayoutSettings = useMemo(
    () => toLayoutRows(staticColumns[SHEETS.MAIN] ?? []),
    [staticColumns, toLayoutRows]
  );
  const columnLayoutDefaults = useMemo(
    () => toLayoutRows(originalStaticColumns[SHEETS.MAIN] ?? []),
    [originalStaticColumns, toLayoutRows]
  );

  const validate = useSalesFuturePrice01Validation();
  const { t } = useTranslation();
  const sessionUserId = useSessionStore(s => s.session.userId);
  const session = useSessionStore(s => s.session);

  // Division 기본 선택 (DMF0003/DMF0040/DMF0053 정본 통일). 비어 있을 때만 채움 - 기존 값은 유지.
  //   목록은 이 화면 조회 가능 사업부(82)로 거른 뒤 쓴다(Form 콤보와 같은 원천·기준, DMF0003_01 과 같은 방식).
  //   주의: 복원값이 목록 밖(예: 82 제한 전에 고른 40)이면 그대로 두지 않는다 - 목록 첫 행으로 바꾸고
  //   하위 조회조건도 콤보 변경과 똑같이 되돌린다. 목록이 비면 공란으로 두어 조회 시 MSG00097 로 막는다.
  //   콤보 응답 전(undefined)에는 판단하지 않는다.
  const [myDivisions] = useTabComboQueries({ filters: [SEARCH_COMBO.division] });
  useEffect(() => {
    if (!myDivisions) return;
    const codes = filterSearchableDivisions(myDivisions)
      .map(r => String(r.CODE ?? '').trim())
      .filter(Boolean);
    if (sc.divisionId) {
      if (codes.includes(sc.divisionId.trim())) return;
      setSearchCondition({ divisionId: codes[0] ?? '', ...RESET_BELOW_DIVISION });
      return;
    }
    if (codes.length === 0) return;
    const sessionDiv = String(session.div ?? '');
    setSearchCondition({ divisionId: codes.includes(sessionDiv) ? sessionDiv : codes[0] });
  }, [myDivisions, sc.divisionId, session.div, setSearchCondition]);

  // ui-dynamic-property-management §3 / screen-meta-and-permissions #50 — Menu Button 권한 동적 fetch
  const { hasButton } = useTabBtnPermissions({ menuId: MENU_ID });

  // ⭐ 편집 가능 division (메타 구동 — 하드코딩 제거) — CMBO 'SalesFuturePriceEditableDivision'
  //   (lookup DM_EDITABLE_DIVISION_ALLOW, SEGMENT1='DMF0020' → 편집가능 division CODE).
  //   현행 업무규칙: 82(Power)만 편집 가능. 40/81/81_* = 편집제약(셀 편집불가 + Insert/Delete/Save 미표시).
  //   메타 미적용/빈 응답 시 fallback = {'82'} (하드코딩 금지 원칙상 메타 우선, fallback 은 규칙 기본값 1건).
  const [editableDivRows] = useTabComboQueries({ filters: ['SalesFuturePriceEditableDivision'] });
  const editableSet = useMemo(() => {
    const codes = (editableDivRows ?? [])
      .map(r => {
        const code = (r as { CODE?: unknown }).CODE;
        return typeof code === 'string' ? code.trim() : '';
      })
      .filter(Boolean);
    return codes.length > 0 ? new Set(codes) : new Set(['82']);
  }, [editableDivRows]);
  // 현재 조회 division 이 편집 가능한지 — 셀 편집(그리드) + Insert/Delete/Save 버튼 표시의 division 게이트.
  const editable = isEditableDivision(sc.divisionId, editableSet);
  // 조회한 버전이 Current 인지 — 셀 편집 진입 + Insert/Save 의 버전 게이트 (AS-IS isCurVersion, EditButton .cs L868).
  //   기준은 조회조건 입력값(sc)이 아니라 실제로 조회한 filters[MAIN].versionType 이다. 과거 버전을 조회한 뒤
  //   드롭다운만 Current 로 되돌리고 재조회하지 않은 화면은 그리드에 과거 데이터가 남아 있으므로 여전히 편집 불가.
  //   조회 전(filters 없음)에는 입력값으로 판정한다 — 그 때는 그리드가 비어 있어 결과가 같다.
  //   종전(2026-10-08 통합테스트 지적 전)에는 입력은 되고 Save 에서만 MSG00448 로 막혀 입력값이 버려졌다.
  const appliedVersion = (filters[SHEETS.MAIN] as { versionType?: string } | undefined)?.versionType;
  const isCurrentVersion = normalizeVersionIds(appliedVersion ?? sc.versionId) === 'Current';

  // ⭐ Sales Site → End Customer 자동 매핑 원천 — 기존 콤보 'SiteEndCustomerMapDMF0082'
  //   (SELECT SCM_SITE_ID CODE, NVL(END_CUSTOMER,'-') NAME FROM SCM_MST_SITE WHERE DIVISION_ID=TRIM(@divisionId)).
  //   (DIV, SITE) → END_CUSTOMER 1:1 실측 확인(2026-09-08). 신규행 Sales Site 콤보 변경 시 Grid 가 이 맵으로 파생.
  const [siteEcRows] = useTabComboQueries({
    filters: [{ comboId: SITE_EC_COMBO_ID, divisionId: `'${sc.divisionId}'` }] as never,
  });
  const siteEndCustomerMap = useMemo(() => buildSiteEndCustomerMap(siteEcRows), [siteEcRows]);

  // 메인 그리드 SP (P_DMF0020_GET_FUTUREPRICE_INFO — 4 IN + 2 OUT)
  const { data, refetch, isLoading, isFetching } = useTabProcQuery<MENU_ID, SHEETS.MAIN>({
    menuId: MENU_ID,
    sheetName: SHEETS.MAIN,
    tabId,
    filters: filters[SHEETS.MAIN],
    enabled: !!filters[SHEETS.MAIN],
  });
  const loading = isLoading || isFetching;

  // ⭐ 조회 기간 시간축 (SP P_DMF0020_GET_SPREAD_TITLE_DATE — BTN_MPG main/SPREAD_TITLE_DATE, SEARCH 와 같은 그룹 권한).
  //   그리드 동적 컬럼 뼈대용. 조회 SP 는 기간 전체 컬럼을 내려주지만 BE 가 NULL 컬럼을 응답에서 빼서
  //   값 있는 주차만 컬럼이 서던 문제(2026-10-13 통테 "5주만 표시") — 사유와 키 규칙은 utils/period.util.
  //   기준은 입력값(sc)이 아니라 실제 조회한 filters[MAIN] 기간이다 — 그리드 데이터와 같은 기간이어야 한다.
  //   createdBy 는 BE 자동 채움 대상이 아니라(sesUserId/mnuId 만) 직접 싣는다. 실패해도 alert 없이 빈 축으로
  //   두어 종전(행 키만으로 컬럼) 동작으로 폴백한다 — 조회 자체를 막지 않는다.
  const appliedPeriod = filters[SHEETS.MAIN] as
    | { fromYyyymmdd?: string; toYyyymmdd?: string }
    | undefined;
  const axisFrom = appliedPeriod?.fromYyyymmdd ?? '';
  const axisTo = appliedPeriod?.toYyyymmdd ?? '';
  const { data: axisRows } = useQuery<PeriodAxisRow[]>({
    queryKey: [MENU_ID, 'periodAxis', tabId, axisFrom, axisTo, sessionUserId ?? ''],
    queryFn: async () => {
      const res = await apiClient.post<{ O_RC1?: PeriodAxisRow[]; o_rc1?: PeriodAxisRow[] }>(
        `/${MENU_ID}/${SHEETS.MAIN}/SPREAD_TITLE_DATE/call-proc`,
        { startYyyymmdd: axisFrom, endYyyymmdd: axisTo, createdBy: sessionUserId ?? '' }
      );
      if (res.status >= 400 || Number(res.data?.code)) return [];
      // 커서 키는 PROC_M COL_NM 그대로다 — 이 SP 는 'O_RC1'(대문자), 조회 SP 는 'o_rc1'. 등록이 바뀌어도 받도록 둘 다 본다.
      const r = res.data?.result;
      return r?.O_RC1 ?? r?.o_rc1 ?? [];
    },
    enabled: !!axisFrom && !!axisTo,
  });
  const periodBindings = useMemo(() => periodBindingsOf(axisRows), [axisRows]);

  // ⭐ 환율 데이터 (SP PKG_DMF0020.P_DMF0020_GET_FUTUREPRICE_INFO — ExchangeRateModal 동일 소스).
  //   LOC 편집 시 KRW/USD/RTF 형제 measure 를 환율 재계산(AS-IS GetExchangeRate)해 3쌍 전송하기 위함.
  //   조회 기간(sc)으로 fetch — react-query 캐시. 저장 시 buildExchangeRateMap 으로 룩업.
  const exchangeFilters = useMemo(
    () =>
      ({
        startYyyymmdd: `${sc.startYyyymmdd.slice(0, 6)}01`,
        endYyyymmdd: sc.endYyyymmdd,
      }) as never,
    [sc.startYyyymmdd, sc.endYyyymmdd]
  );
  const { data: exchangeData, refetch: refetchExchange } = useTabProcQuery<MENU_ID, SHEETS.EXCHANGE>({
    menuId: MENU_ID,
    sheetName: SHEETS.EXCHANGE,
    tabId,
    filters: exchangeFilters,
    enabled: !!sc.startYyyymmdd && !!sc.endYyyymmdd,
  });
  // Insert LOC 행 동적셀 편집 시 형제 measure 환율 재계산용 맵 (grid 로 전달, save 와 동일 소스).
  const exchangeRateMap = useMemo(
    () => buildExchangeRateMap((exchangeData as { o_rc1?: ExchangeRateRow[] })?.o_rc1 ?? []),
    [exchangeData]
  );

  // ⚠️ 화면 진입 시 자동 조회 제거 (2026-06-21 사용자 보고: 조회 시간 큼).
  //    SP `DMF0020_GET_SCM_MST_FUTURE_PRICE` 가 대용량 데이터 + 18 IN params + PIVOT 처리로 무거움.
  //    AS-IS .cs Form_Load 의 자동 조회는 적용 안 함 — 사용자가 조회조건 입력 후 Search 버튼 (F5) 으로 직접 trigger.

  // ⭐ master hook §2.3 + §5 — mount 시 1회 fetch (admin 메타 즉시 반영 baseline)
  //   + sessionStorage 의 이전 filters cache 무효화 — incomplete payload (sesUserId 누락 등) 재사용 회피.
  //     사용자 검색 버튼 → setFilter() 새 payload 만 사용.
  useEffect(() => {
    void restoreSearchConditions(); // F6 저장 조회조건 진입 시 1회 복원 (initialized 가드)
    void fetchStaticColumns(sc.divisionId); // ⭐ divisionId → SP 서버측 DIVISION_ID 필터
    void fetchBatchColumns(sc.divisionId); // ⭐ Batch 팝업 컬럼 선-fetch (open 깜박임 방지)
    void fetchStaticMeasures(sc.divisionId); // DMF0020_01: 사업부별 Measure (82 = RTF 제외 3개)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabId]);

  // GridAction.addRow 로 추가한 신규행은 CollectionView 와 같은 객체를 보관한다.
  const insertedRowsRef = useRef<FuturePriceRow[]>([]);
  const [insertedRowCount, setInsertedRowCount] = useState(0);
  // 신규 행 Model Group 판가 채우기(아래 fillInsertedGroupPrice)의 묶음별 상태. 신규 행을 비울 때 함께 비운다.
  //   Sig    : 마지막 조회 키(서명) — 같은 키로 다시 부르지 않고, 응답이 늦게 와 그 사이 키가 바뀐 경우를 걸러 낸다.
  //   Filled : 프로시저 값으로 채운 가격 칸 — 키가 바뀌면 이 칸만 지운다(사용자가 직접 넣은 LOC 는 건드리지 않는다).
  const mdlGrPriceSigRef = useRef(new Map<string, string>());
  const mdlGrPriceFilledRef = useRef(new Map<string, string[]>());

  const clearInsertedRows = useCallback(() => {
    const g = gridRef.current;
    const source = g?.collectionView?.sourceCollection;
    if (source) {
      for (let i = source.length - 1; i >= 0; i--) {
        if (source[i]?.CRUD_TYPE === 'I') source.splice(i, 1);
      }
      g.collectionView.refresh();
    }
    insertedRowsRef.current = [];
    setInsertedRowCount(0);
    mdlGrPriceSigRef.current.clear();
    mdlGrPriceFilledRef.current.clear();
  }, []);

  const updateInsertedGroup = useCallback((groupId: string, values: Record<string, string>) => {
    insertedRowsRef.current.forEach(row => {
      if (row.INSERT_GROUP_ID !== groupId) return;
      Object.entries(values).forEach(([binding, value]) => {
        editTrackerRef.current?.storeChange(
          row as unknown as WijmoRowItem,
          binding,
          row[binding] as WijmoPrimitive,
          value
        );
        row[binding] = value;
      });
    });
    gridRef.current?.refresh();
  }, []);

  // ⭐ 82 신규 행 — 대표 여부 · Model Group 판가 채우기 (사용자 요청 2026-11-12).
  //   신규 행 묶음의 Sales Site · Project · Model · Incoterms · FCST Type · Currency 가 다 차면
  //   PKG_DMF0020_01.P_DMF0020_01_GET_MDL_GR_PRICE 를 부르고, 받은 값을 묶음에 붙인다.
  //     머리 행(YYYYMMDD 없음) : MDL_GR, PRC_RPSN(Y/N)
  //     판가 행(PRC_RPSN='Y' 일 때만) : YYYYMMDD · MEASURE(LOC/KRW/USD) · PRICE — 이번 주 이후, 조회 기간 안
  //   PRC_RPSN='Y' 면 그 묶음의 LOC 는 기존 행과 같이 잠긴다(Grid isRepresentativeLocked) — 받은 판가가 그대로 값이다.
  //   'N' 이면 종전처럼 사용자가 LOC 를 넣는다.
  //   부르는 곳: Grid cellEditEnded(직접 입력 · 콤보 · 붙여넣기) + 아래 Project · Model 팝업 콜백.
  //   기간은 실제 조회한 기간(axisFrom · axisTo)이다 — 화면의 가격 칸이 그 기간으로 서 있다.
  const mdlGrPriceCtxRef = useRef({ from: axisFrom, to: axisTo });
  mdlGrPriceCtxRef.current = { from: axisFrom, to: axisTo };
  const fillInsertedGroupPrice = useCallback(async (groupId: string) => {
    const group = insertedRowsRef.current.filter(row => row.INSERT_GROUP_ID === groupId);
    const head = group[0];
    if (!head || cellStr(head.DIVISION_ID).trim() !== DIVISION.POWER) return;

    const keyValues = [
      head.PROJECT_CODE,
      head.SCM_SITE_ID,
      head.ITEM_ID,
      head.INCOTERMS,
      head.FCST_TYPE,
      head.CURRENCY,
    ].map(v => cellStr(v).trim());
    // Currency '/' 는 통화 미설정이다(조회 프로시저가 빈 통화를 '/' 로 내려준다).
    const complete = keyValues.every(v => v !== '') && keyValues[5] !== '/';
    const { from, to } = mdlGrPriceCtxRef.current;
    const sig = complete ? JSON.stringify([...keyValues, from, to]) : '';
    if ((mdlGrPriceSigRef.current.get(groupId) ?? '') === sig) return;
    mdlGrPriceSigRef.current.set(groupId, sig);

    const refresh = () => gridRef.current?.invalidate(true);
    // 키가 바뀌었다 — 앞서 프로시저 값으로 채운 칸과 대표 표시를 먼저 걷는다.
    const clearFilled = () => {
      const filled = mdlGrPriceFilledRef.current.get(groupId) ?? [];
      for (const row of group) {
        for (const binding of filled) delete row[binding];
        row.PRC_RPSN = '';
      }
      mdlGrPriceFilledRef.current.delete(groupId);
    };
    clearFilled();
    if (!sig) {
      refresh();
      return;
    }

    type MdlGrPriceRow = {
      MDL_GR?: string | null;
      PRC_RPSN?: string | null;
      YYYYMMDD?: string | null;
      MEASURE?: string | null;
      PRICE?: number | string | null;
    };
    let rows: MdlGrPriceRow[] | null = null;
    try {
      const res = await apiClient.post<{ O_RC1?: MdlGrPriceRow[]; o_rc1?: MdlGrPriceRow[] }>(
        `/${MENU_ID}/${SHEETS.MAIN}/${MDL_GR_PRICE_ACTION}/call-proc`,
        {
          divisionId: cellStr(head.DIVISION_ID).trim(),
          projectCode: keyValues[0],
          scmSiteId: keyValues[1],
          itemId: keyValues[2],
          incoterms: keyValues[3],
          fcstType: keyValues[4],
          currency: keyValues[5],
          fromYyyymmdd: from,
          toYyyymmdd: to,
        } satisfies Record<(typeof MDL_GR_PRICE_PARAM_KEYS)[number], string>
      );
      if (res.status < 400 && !Number(res.data?.code)) {
        const result = res.data?.result;
        rows = result?.o_rc1 ?? result?.O_RC1 ?? [];
      }
    } catch (error) {
      console.error('[DMF0020_01] Model Group 판가 조회 실패', error);
    }
    // 그 사이 키를 또 바꿨으면 이 응답은 버린다 — 새 키의 호출이 따로 나가 있다.
    if ((mdlGrPriceSigRef.current.get(groupId) ?? '') !== sig) return;
    if (!rows) {
      // 실패 — 서명을 지워 같은 키로 다시 시도할 수 있게 둔다. 신규 행은 종전처럼 직접 입력으로 남는다.
      mdlGrPriceSigRef.current.delete(groupId);
      refresh();
      return;
    }

    const headRow = rows.find(row => !cellStr(row.YYYYMMDD).trim());
    const mdlGr = cellStr(headRow?.MDL_GR).trim();
    const isRepresentative = cellStr(headRow?.PRC_RPSN).trim() === 'Y';
    for (const row of group) {
      if (mdlGr) row.MDL_GR = mdlGr;
      row.PRC_RPSN = headRow ? (isRepresentative ? 'Y' : 'N') : '';
    }
    if (isRepresentative) {
      // 화면에 서 있는 가격 칸에만 넣는다. Weekly 는 같은 날짜 칸, Monthly 는 그 달 칸에 그 달의 첫 주 값을 넣는다
      //   (월 칸 값은 저장 때 그 달의 이번 주 이후 주차로 똑같이 전개된다 — handleSave).
      const bindings = (gridRef.current?.columns ?? []).map(col => col.binding ?? '');
      const weekly = new Set(bindings.filter(b => /^W_\d{8}$/.test(b)));
      const monthly = new Map<string, string>();
      for (const b of bindings) if (/^M_\d+$/.test(b)) monthly.set(b.slice(2, 8), b);
      const isMonthly = monthly.size > 0 && weekly.size === 0;
      const byMeasure = new Map(group.map(row => [cellStr(row.MEASURE).trim(), row] as const));
      // 대표 묶음은 판가를 Model Group 화면이 정한다 — 사용자가 먼저 넣어 둔 가격 칸은 비우고 받은 값으로 채운다.
      for (const row of group) {
        for (const key of Object.keys(row)) if (/^[WM]_\d+$/.test(key)) delete row[key];
      }
      const filled = new Set<string>();
      for (const priceRow of rows) {
        const ymd = cellStr(priceRow.YYYYMMDD).trim();
        const target = byMeasure.get(cellStr(priceRow.MEASURE).trim());
        const price = Number(priceRow.PRICE);
        if (!ymd || !target || priceRow.PRICE == null || Number.isNaN(price)) continue;
        const binding = isMonthly ? monthly.get(ymd.slice(0, 6)) : `W_${ymd}`;
        if (!binding || (!isMonthly && !weekly.has(binding))) continue;
        // 결과는 날짜순이다 — Monthly 는 그 달에서 먼저 온(가장 이른) 주의 값만 쓴다.
        if (isMonthly && target[binding] != null) continue;
        target[binding] = price;
        filled.add(binding);
      }
      mdlGrPriceFilledRef.current.set(groupId, [...filled]);
    }
    refresh();
  }, []);
  const handleInsertKeyEdited = useCallback(
    (groupId: string) => void fillInsertedGroupPrice(groupId),
    [fillInsertedGroupPrice]
  );

  // #23 blnWork — 저장 in-flight 가드 (연속작업 방지, AS-IS L1549 MSG00137).
  const savingRef = useRef(false);
  // 저장 진행중 오버레이(원형 스피너) — mkt-fcst/sales-plan 과 동일 패턴. savingRef 는 재진입 차단용
  //   (비반응), 화면 표시는 반응 state 가 필요하므로 둘을 handleSave 에서 함께 토글한다.
  const [isSaving, setIsSaving] = useState(false);
  // ⭐ 저장 직후 재조회 데이터에서 "방금 저장한 행" 위치로 스크롤/선택 (신규 행이 맨 위 → 정렬 위치로
  //   이동해 "안 보임"으로 인지되는 문제 해소). 값 = 저장한 첫 LOC 행의 그룹 키.
  const scrollTargetRef = useRef<string | null>(null);

  // Division 조건 변경 시 Grid 초기화 — 이전 division 의 조회결과/신규행/편집추적 제거(재조회 전 빈 상태).
  //   초기 마운트(또는 persist 복원)는 제외 — 실제 division '변경' 시에만 동작.
  const prevDivisionRef = useRef(sc.divisionId);
  useEffect(() => {
    if (prevDivisionRef.current === sc.divisionId) return;
    prevDivisionRef.current = sc.divisionId;
    clearInsertedRows();
    editTrackerRef.current?.clearChanges();
    clearFilters(); // filters[MAIN] 제거 → query disabled → spRows 비움
    // ⭐ 컬럼 개인화 무효화 — TITLESET_USER 는 division 무관 1벌인데 컬럼 세트는 division 별로 다르다.
    //   비우지 않으면 이전 division 레이아웃이 새 division 컬럼에 적용돼 전 컬럼이 숨는다.
    clearUserColumnLayout();
    void fetchStaticColumns(sc.divisionId); // ⭐ division 변경 시 컬럼 재조회 (SP DIVISION_ID 서버측 필터)
    void fetchBatchColumns(sc.divisionId); // ⭐ Batch 팝업 컬럼도 division 동기화 (모달 open 깜박임 방지)
    // DMF0020_01: Measure 도 사업부마다 다르다(82 는 RTF 없음) — 신규 행 묶음 크기가 바로 맞도록 함께 다시 받는다.
    void fetchStaticMeasures(sc.divisionId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sc.divisionId, clearFilters]);

  // Column 설정 저장 = Grid 초기화 의무 (사용자 요구 2026-08-05).
  //   저장 즉시 표시 컬럼이 바뀌므로, 이전 설정으로 조회해 둔 rows 를 그대로 두면 화면의 컬럼
  //   구성과 데이터가 어긋난다. 그리드를 공백으로 되돌리고 재조회는 Search 로만
  //   (위 division 변경 초기화와 동일 정책).
  //   removeQueries([tabId]) 필수 — queryKey 는 filters '값' 기반이라 동일 조건으로 다시
  //   Search 하면 전역 staleTime=Infinity 캐시가 이전 설정으로 받은 rows 를 그대로 돌려준다.
  const clearGridOnSettingChange = () => {
    clearInsertedRows();
    editTrackerRef.current?.clearChanges();
    clearFilters();
    queryClient.removeQueries({ queryKey: [tabId] });
  };

  // Modal open state
  const [openExchange, setOpenExchange] = useState(false);
  // Exchange Rate 팝업 기본 기간 — 참조를 고정한다. 팝업은 이 값이 바뀌면 기간을 초기화하므로, 매 렌더 새 객체를
  //   넘기면 팝업이 열린 동안 부모가 다시 렌더될 때마다 사용자가 고른 기간과 입력 중인 User Define 이 초기화된다.
  const exchangeDefaultPeriod = useMemo(
    () => ({ start: sc.startYyyymmdd.slice(0, 6), end: sc.endYyyymmdd.slice(0, 6) }),
    [sc.startYyyymmdd, sc.endYyyymmdd]
  );
  const [openBatch, setOpenBatch] = useState(false);
  const [openVersion, setOpenVersion] = useState(false);
  const [openTitleSet, setOpenTitleSet] = useState(false);
  // 저장 후 Range Rate 초과 리스트 (AS-IS ds.Tables[2] → SalesPriceRangePopUp) — SAVE 응답 o_rc1.
  const [rangeRows, setRangeRows] = useState<SalesPriceRangeRow[]>([]);
  const [openRange, setOpenRange] = useState(false);

  // Insert row popup state — PROJECT / ITEM 공용 modal (AS-IS .cs L2040/2044 cellTypeImage 동등)
  const [openProject, setOpenProject] = useState(false);
  const [openItem, setOpenItem] = useState(false);
  const [popupGroupId, setPopupGroupId] = useState<string | null>(null);
  // ⭐ modal cascade (hook #59 §5 / AS-IS CellDoubleClick L3229~3294) — 팝업 필터는 조회조건이 아니라
  //   "클릭한 행의 상위 셀 값" (Form_Load(false, div, team, endCustomer, site, project[, item]) 1:1).
  const [popupRow, setPopupRow] = useState<FuturePriceRow | null>(null);
  // ⭐ 성능(2026-07-08) — 참조 안정 콜백(useCallback). inline arrow 로 넘기면 매 렌더 새 함수 →
  //   Grid 의 대형 useEffect(deps 에 onPopupCellDblClick 포함)가 렌더마다 재실행(핸들러 5종 재등록 +
  //   new MergeManager + invalidate(true) 전체 리프레시). setState 함수들은 참조 고정이라 deps [].
  const handlePopupCellDblClick = useCallback((modalKey: string, row: FuturePriceRow) => {
    setPopupGroupId(row.INSERT_GROUP_ID ?? null);
    setPopupRow(row); // cascade — 클릭 행의 상위 셀 값을 팝업 필터로 (AS-IS L3229~3247)
    if (modalKey === 'PROJECT') setOpenProject(true);
    else if (modalKey === 'ITEM') setOpenItem(true);
  }, []);

  // ----- Button 10대 매핑 -----
  const handleSearch = () => {
    const v = validate.validateFind(sc);
    if (!v.ok) return;
    setFilter();
    // ⭐ 2026-07-03 — refetch?.() 제거: refetch 는 "이 렌더" 관찰자(=이전 filters, division 변경 직후엔
    //   undefined)로 즉시 발사되어 실제 조회와 병렬로 전-파라미터 NULL SP 호출이 매번 1회 나감
    //   (BE SQL_LOG 실측 88ms~13s — 풀 커넥션 점유 + GTT DELETE 낭비, enabled:false 도 우회).
    //   재조회 트리거는 useTabProcQuery 내부가 담당: filters 참조 변경 → 이전 키 invalidate
    //   (동일 조건 재검색 = 같은 해시 = active refetch) / 값 변경 = 새 키 자동 fetch.
    clearInsertedRows();
    // ⭐ master hook §2.4 — Search 시 admin 메타 refetch (admin 변경 즉시 반영)
    void fetchStaticColumns(sc.divisionId); // ⭐ divisionId → SP 서버측 DIVISION_ID 필터
    void fetchBatchColumns(sc.divisionId); // Batch 팝업 컬럼도 함께 갱신 (팝업 open 전 미리 최신화)
    void fetchStaticMeasures(sc.divisionId);
  };

  // F8 Insert — AS-IS L2049 dtMeasureCount.Rows.Count 만큼 row 추가
  //   ⭐ master hook §5 — Measure 동적 fetch (SCM_MST_SHEET_MEASURE 의 VALID_YN='Y' COLUMN_NAME 만)
  //   admin 변경 즉시 반영. staticMeasures 비어있으면 MEASURE_4 hardcode fallback.
  const handleInsert = () => {
    const g = gridRef.current;
    if (!g) return;
    if (!editable) return; // 편집제약 division 방어 (버튼도 미표시되나 이중 가드)
    // 조회 전 Insert 차단 (MSG01091) — 동적 컬럼이 없어 가격을 넣을 수 없다. filters[MAIN] 은 Search 때 생기고
    //   사업부 변경 · 컬럼 설정 저장 시 clearFilters 로 지워지므로 "조회 상태" 판정에 그대로 쓴다.
    if (!filters[SHEETS.MAIN]) {
      void setAlert({ type: 'alert', content: t(MSG.SEARCH_FIRST, '_조회 후 추가하십시오.') });
      return;
    }
    // ⭐ isCurVersion 게이트 (MSG00448) — 과거버전 조회 상태에서는 Insert 불가.
    //   AS-IS EditButton(.cs L868~): txtVersion=='Current' 조회일 때만 편집/신규 허용.
    //   판정 원천은 실제 조회 버전(isCurrentVersion) — 그리드 셀 편집 차단과 같은 기준.
    if (!isCurrentVersion) {
      void setAlert({
        type: 'alert',
        content: t(MSG.EDIT_NOT_CURRENT_VER, '_현재 버전이 아닙니다.'),
      });
      return;
    }
    // AS-IS InsertRow L1815: siMain.Insert2(dtMeasureCount.Rows.Count) — measure 개수만큼 행 추가.
    //   admin SCM_MST_SHEET_MEASURE(VALID_YN='Y') COLUMN_NAME 우선. ⭐ COLUMN_NAME 유효값만 사용
    //   (admin 이 빈값/다른 필드 반환 시 undefined 누적 방지) → 유효 measure 0개면 AS-IS 4종(MEASURE_4) fallback.
    //   ⚠️ BE GridMeasure DTO = camelCase(colNm/display). 정렬은 SP 반환 순서(배열 순서), 노출 measure(display!==false)만.
    const validMeasures = (staticMeasures[SHEETS.MAIN] ?? [])
      .filter(m => m.display !== false)
      .filter(m => !!(m.colNm ?? '').trim())
      .map(m => m.colNm.trim());
    // 신규행 measure 정렬 = 조회 결과에 나타난 순서 (사용자 요구 2026-08-23).
    //   admin 메타(SCM_MST_SHEET_MEASURE) 반환 순서와 SP 조회 결과의 measure 배치가 다르면 신규행만
    //   다른 순서로 쌓여 기존 행과 어긋나 보인다 → 조회된 행의 measure 최초 등장 순서를 기준으로 정렬한다.
    //   대상 measure "집합" 은 그대로 admin 메타(AS-IS dtMeasureCount) — 순서만 조회 결과에 맞춘다.
    //   조회 전(그리드 비어있음)이면 기준이 없으므로 기존대로 admin 메타 순서.
    const spRowsNow = (data as { o_rc1?: FuturePriceRow[] })?.o_rc1 ?? [];
    const measureOrder: string[] = [];
    for (const r of spRowsNow) {
      const m = String(r.MEASURE ?? '').trim();
      if (m && !measureOrder.includes(m)) measureOrder.push(m);
    }
    // 조회 결과에 없는 measure 는 뒤로 — sort 안정성(ES2019)으로 admin 메타 상대순서 유지.
    const measureRank = (m: string): number => {
      const i = measureOrder.indexOf(m);
      return i < 0 ? Number.MAX_SAFE_INTEGER : i;
    };
    // 메타가 비었을 때의 대비값도 사업부를 따른다 — 82 는 RTF 가 없는 3개(DMF0020_01 Measure 메타와 같은 구성).
    const measures: readonly string[] =
      validMeasures.length === 0
        ? sc.divisionId === DIVISION.POWER
          ? MEASURE_FALLBACK_82
          : MEASURE_4
        : measureOrder.length === 0
          ? validMeasures
          : [...validMeasures].sort((a, b) => measureRank(a) - measureRank(b));
    const groupId = `I_${Date.now()}`;
    const newRows: FuturePriceRow[] = measures.map(
      (m): FuturePriceRow => ({
        CRUD_TYPE: 'I',
        INSERT_GROUP_ID: groupId,
        DIVISION_ID: sc.divisionId,
        DEPT_ID: '',
        END_CUSTOMER: '',
        SCM_SITE_ID: '',
        PROJECT_CODE: '',
        PROJECT_STATUS: '',
        BIZ_TYPE_NAME: '',
        ITEM_ID: '',
        INCOTERMS: '',
        FCST_TYPE: '',
        DOM_EXP: '',
        PLANT_SITE_ID: '',
        CURRENCY: '',
        PRICE_EXIST: '',
        MEASURE: m,
      })
    );
    // measures 순서 그대로 한 세트로 원자적 삽입 — 앵커를 세트 전체에 대해 한 번만 계산해
    //   한 번에 splice 하므로(addRowSet 주석 참고) 예전처럼 호출 순서와 실제 삽입 순서가
    //   어긋나(2026-08-23 실측: LOC/USD/KRW/RTF 가 조회 순서와 반대) source.indexOf 로
    //   순서를 다시 맞추는 수작업 보정이 더는 필요 없다.
    const addedRows = GridAction.addRowSet(
      g as unknown as FlexGridType<WijmoRowItem>,
      newRows as unknown as Partial<WijmoRowItem>[],
      'above',
      {
        preserveMergeManager: true,
        // measure 묶음(RTF/KRW/USD/LOC = 같은 9키) 중 어느 행을 눌러도 묶음 맨 위에 넣는다.
        //   MEASURE 칸은 머지가 없어 머지 경계 보정이 걸리지 않는다 — 종전에는 KRW 행을 누르면
        //   RTF 와 KRW 사이에 신규 세트가 끼어 RTF 가 묶음에서 떨어져 보였다(사용자 보고 2026-10-13).
        //   묶음 판정 키는 저장·환율 재계산과 같은 groupKeyOf(KEY_COLS). SalesPlan/ForecastPrice 와 같은
        //   GridAction.addRowSet groupKey 통로 — 미저장 신규 세트를 다시 눌렀을 때의 처리도 공용 규칙을 따른다.
        groupKey: (row: WijmoRowItem) => groupKeyOf(row as Record<string, unknown>),
      }
    ) as unknown as FuturePriceRow[] | undefined;

    insertedRowsRef.current = [...(addedRows ?? []), ...insertedRowsRef.current];
    setInsertedRowCount(insertedRowsRef.current.length);
  };

  // F9 Delete — AS-IS L275~ DeleteButton (신규 'I' 행만 제거, 같은 INSERT_GROUP_ID 4 row 묶음 삭제)
  const handleDelete = () => {
    const g = gridRef.current;
    if (!g) return;
    const sel = g.selectedItems[0] as FuturePriceRow | undefined;
    if (!sel || sel.CRUD_TYPE !== 'I') {
      void setAlert({ type: 'alert', content: t('LBL00666', 'Only new rows can be deleted.') });
      return;
    }
    const gid = sel.INSERT_GROUP_ID;
    const source = g.collectionView.sourceCollection;
    for (let i = source.length - 1; i >= 0; i--) {
      if (gid ? source[i]?.INSERT_GROUP_ID === gid : source[i] === sel) source.splice(i, 1);
    }
    insertedRowsRef.current = insertedRowsRef.current.filter(row =>
      gid ? row.INSERT_GROUP_ID !== gid : row !== sel
    );
    setInsertedRowCount(insertedRowsRef.current.length);
    g.collectionView.refresh();
  };

  // F7 Save — AS-IS DMF0020_SAVE_SCM_MST_FUTURE_PRICE_ALL (1,279 lines) → To-Be 17 ^-delim CLOB
  //   각 row 는 (Insert 'I' / Update 'U' / Delete 'D') 별 4 measure × M dynamic col 펼침 (YYYYMMDD, PRICE)
  //   Inserted row 만 'I', SP 결과 row 의 dynamic cell 수정값 'U' (사용자 LOC row 만 editable)
  const handleSave = async () => {
    // #23 blnWork — 연속작업(저장 in-flight 중 재클릭) 방지 (AS-IS L1549, MSG00137).
    if (savingRef.current) {
      void setAlert({
        type: 'alert',
        content: t('MSG00137', '_이전 작업이 아직 실행 중입니다. 잠시 후 다시 시도해주세요.'),
      });
      return;
    }
    // ⭐ isCurVersion 게이트 (MSG00448) — 과거버전 조회 상태에서는 저장 불가 (AS-IS L868 편집 대전제).
    //   셀 편집이 이미 차단되므로 평소에는 도달하지 않는 2차 가드. 판정 원천은 실제 조회 버전(isCurrentVersion).
    if (!isCurrentVersion) {
      void setAlert({
        type: 'alert',
        content: t(MSG.EDIT_NOT_CURRENT_VER, '_현재 버전이 아닙니다.'),
      });
      return;
    }
    const spRowsAll = (data as { o_rc1?: FuturePriceRow[] })?.o_rc1 ?? [];
    const insertedRows = insertedRowsRef.current;
    // AS-IS SaveData = I/M/D 통합. 편집된 기존 행은 EditTracker 가 자동 CRUD_TYPE='M' 마킹.
    const editedRows = spRowsAll.filter(r => r.CRUD_TYPE === 'M');
    const targetRows = [...insertedRows, ...editedRows];

    // ⭐ fnValidation 정합 — 신규 행 중복은 "화면 전체 행(기존 조회분 포함)" 대비 검사 (AS-IS L2267).
    const v = validate.validateSaveRows(targetRows, [...insertedRows, ...spRowsAll], sc);
    if (!v.ok) return;

    // 저장 확인창(MSG00001 "저장하시겠습니까?") — 검증 통과 후 저장 직전 (사용자 요구 2026-10-09,
    //   종전 "확인창 없이 즉시 저장"(2026-08-25) 번복). 취소 시 편집분 유지하고 중단. 다른 저장 화면
    //   (production-request/plan-yield/shipment-* 등) 공통 패턴과 정합.
    const confirmed = await setAlert({
      type: 'confirm',
      content: t(MSG.CONFIRM_SAVE, '_저장하시겠습니까?'),
    });
    if (!confirmed) return;

    // 17 IN params 의 ^-delim 누적 array (AS-IS SaveData nvc 동등)
    const acc: Record<string, string[]> = {
      activeFlag: [],
      divisionId: [],
      projectCode: [],
      scmSiteId: [],
      plantSiteId: [],
      itemId: [],
      yyyymmdd: [],
      currency: [],
      measure: [],
      domExp: [],
      fcstType: [],
      incoterms: [],
      price: [],
      // ⭐ createdBy/lastUpdatedBy 키명 회피 (createdByList/lastUpdatedByList):
      //    BE NDaoInterface._selectList 가 정확히 'createdBy'/'lastUpdatedBy' 키를 세션 userId
      //    단일값으로 덮어써 ^×N 배열이 1토큰으로 붕괴 → SP CREATED_BY NULL(ORA-01400).
      //    BE 가 가로채지 않는 키명으로 보내고 PROC_M COL_NM(14/16)도 동일 매핑(21_…sql).
      createdByList: [],
      creationDate: [],
      lastUpdatedByList: [],
      rownumKey: [],
    };
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const userId = sessionUserId ?? ''; // 세션 사용자 (하드코딩 제거 — screen-additional-skills #45)
    let rownum = 0;

    // EditTracker 변경 셀 맵 — 'M' 행은 변경된 binding 만 전송 (AS-IS red cell 동등).
    const changedMap = editTrackerRef.current?.getOriginalValues();

    // 환율 룩업 (AS-IS dtFuturePrice = GetFuturePriceInfo) — LOC → KRW/USD 재계산용.
    const erRows = (exchangeData as { o_rc1?: ExchangeRateRow[] })?.o_rc1 ?? [];
    const erMap = buildExchangeRateMap(erRows);
    // RTF 등 비통화 measure 저장 제외 판정용 통화코드 집합 (환율 데이터 구동 — 하드코딩 금지).
    const saveCurrencyCodes = currencyCodesFromRateMap(erMap);

    // 형제 measure 행 (LOC 제외) — insert: 같은 INSERT_GROUP_ID / edit: 같은 그룹 키 (spRowsAll).
    const siblingsOf = (locRow: FuturePriceRow): FuturePriceRow[] => {
      if (locRow.CRUD_TYPE === 'I') {
        const gid = locRow.INSERT_GROUP_ID;
        return insertedRows.filter(r => r.INSERT_GROUP_ID === gid && (r.MEASURE ?? '') !== 'LOC');
      }
      // 묶음은 조회 시점 통화로 가른다 — Currency 를 바꿔 현재 통화가 이웃 묶음과 같아진 경우
      //   현재 값(groupKeyOf)으로 찾으면 두 묶음의 KRW·USD 가 함께 잡혀 같은 주차가 두 번 전송된다.
      const origKey = (r: FuturePriceRow): string =>
        originalGroupKeyOf(
          r as Record<string, unknown>,
          changedMap?.get(r as never) as Record<string, unknown> | undefined
        );
      const key = origKey(locRow);
      return spRowsAll.filter(r => (r.MEASURE ?? '') !== 'LOC' && origKey(r) === key);
    };

    // 저장 대상 동적 셀 키 추출 — 현재 조회 Bucket 의 컬럼만.
    //   Weekly = W_yyyymmdd / Monthly = M_yyyymmdd (SP 는 월 컬럼도 '월 1일' 8자리 날짜로 내려준다.
    //   M_20260801 형태 — 그래서 아래 dk.slice(2) 가 두 bucket 모두 유효한 YYYYMMDD 가 된다.)
    //   AS-IS L1640 이 M_ 을 제외한 것은 W_/M_ 이 한 그리드에 공존하는 화면에서 월 SUM 컬럼을 빼기
    //   위한 것이다. TO-BE 는 SP 가 bucketType 별로 한 벌만 내려주므로 W_ 로 고정하면 Monthly 편집분이
    //   통째로 수집에서 빠져 저장이 아예 안 된다(사용자 보고 2026-08-26 'No data to save').
    //   그래도 W_ 고정 대신 bucket 분기를 쓰는 이유: Weekly 조회 행에 M_ 키가 섞여 내려오더라도
    //   신규행('I' = 행의 모든 동적 키 수집)이 월 SUM 을 저장하는 사고를 막는다(AS-IS L1640 의도 보존).
    //   'I' 행 = 입력된 모든 셀 / 'M' 행 = EditTracker 가 변경 표시한 셀만.
    // sc.bucketType 은 'W' | 'M' 리터럴 타입이라 enum 과 직접 비교가 안 된다 — 그리드 prop(L800) 과 같은 캐스트.
    const dynKeyRe = (sc.bucketType as BUCKET_TYPE) === BUCKET_TYPE.MONTHLY ? /^M_\d+$/ : /^W_\d+$/;
    const collectDynKeys = (row: FuturePriceRow, isInsert: boolean): string[] => {
      const allDyn = Object.keys(row).filter(k => dynKeyRe.test(k));
      if (isInsert) return allDyn;
      const changed = changedMap?.get(row as never);
      if (!changed) return [];
      // ⭐ 기존 행 Currency 변경 (AS-IS [E20250113-000150], .cs L2826~2900) — 통화는 주차 가격 행의 키라
      //   가격을 안 고쳤어도 이번 주 이후의 가격 칸을 전부 새 통화로 다시 보내야 DB 가 교체된다
      //   (SAVE SP 는 받은 주차만 처리하고, 기존 행 삭제 조건에 통화가 없어 옛 통화 행이 지워진다).
      //   AS-IS 는 그 칸들을 Red 로 칠해 수집시킨다 — 여기서는 LOC 행의 CURRENCY 변경 기록이 그 표식이다
      //   (Grid cellEditEnded A2). 지난 주차/월과 가격이 없는 칸은 보내지 않는다(그리드 isPastDynCol 과 같은 기준).
      if ('CURRENCY' in changed) {
        const monday = yyyymmddOf(thisWeekMonday());
        const rec = row as Record<string, unknown>;
        const isPast = (k: string): boolean =>
          k.startsWith('M_') ? k.slice(2, 8) < monday.slice(0, 6) : k.slice(2) < monday;
        return allDyn.filter(k => k in changed || (!isPast(k) && rec[k] != null && rec[k] !== ''));
      }
      return allDyn.filter(k => k in changed);
    };

    // 키 컬럼은 모두 LOC 행(그룹 대표 = AS-IS CurrentDataRow) 값 사용, measure/price 만 가변.
    const pushEntry = (
      kr: Record<string, unknown>,
      measure: string,
      yyyymmdd: string,
      price: string,
      flag: string
    ): void => {
      rownum++;
      acc.activeFlag.push(flag);
      acc.divisionId.push(toStr(kr.DIVISION_ID));
      // ⭐ Division 저장 키 분기 — 40 은 프로젝트 역할을 END_CUSTOMER40 컬럼이 담당(AS-IS PIVOT 키),
      //   81·82 = PROJECT_CODE. validateSaveRows projectFieldOf 와 정합. (현행 82-only 편집이라 무발현,
      //   향후 40/81 편집 확대 시 정합 확보.)
      acc.projectCode.push(
        toStr(kr.DIVISION_ID) === DIVISION.MOBILITY
          ? toStr(kr.END_CUSTOMER40)
          : toStr(kr.PROJECT_CODE)
      );
      acc.scmSiteId.push(toStr(kr.SCM_SITE_ID));
      // PLANT_SITE_ID 는 값 그대로 전송 — AS-IS 는 div 81 만 그리드 값을 넣고 82/40 은 빈값("")을
      //   보낸다(.cs:1584 p_plant_site_id="" 초기화, 1598 에서 81 일 때만 대입). 빈값을 '-' 로 치환하던
      //   종전 처리는 AS-IS 와 다른 하드코딩이었다.
      acc.plantSiteId.push(toStr(kr.PLANT_SITE_ID));
      acc.itemId.push(toStr(kr.ITEM_ID));
      acc.yyyymmdd.push(yyyymmdd);
      acc.currency.push(toStr(kr.CURRENCY));
      acc.measure.push(measure);
      acc.domExp.push(toStr(kr.DOM_EXP));
      acc.fcstType.push(toStr(kr.FCST_TYPE));
      acc.incoterms.push(toStr(kr.INCOTERMS));
      acc.price.push(price);
      acc.createdByList.push(userId);
      acc.creationDate.push(today);
      acc.lastUpdatedByList.push(userId);
      acc.rownumKey.push(String(rownum));
    };

    // Monthly 백필 실패(spRowsAll 전체에 그 달의 실제 W_ 날짜가 하나도 없음 — 조회 결과가 0건인
    //   상태에서 신규 행만 저장 시도하는 경우에만 발생) 추적. "월 1일" 합성 날짜로 조용히 fallback
    //   하지 않고, 안전하게 저장을 막기 위함(2026-09-09 계획서 §해결방향).
    const missingWeeklyMonths = new Set<string>();

    // Monthly 저장 시 실제 W_ 주차 백필용 — spRowsAll 전체에서 yyyymm → W_yyyymmdd[] union map.
    //   SP 동적 PIVOT 컬럼은 조회기간에만 의존, division/site 등 row 조건과 무관하다
    //   (03_sp_get_scm_mst_future_price.sql:48-59 — BASIS_YYYYMMDD BETWEEN 절만 있고 DIVISION_ID 등
    //   필터 없음) → 조회된 행이 하나라도 있으면 그 W_ 키 집합을 신규 Insert 행에도 그대로 쓸 수 있다.
    //   신규 Insert 행은 W_ 프로퍼티 자체가 없어(Monthly 뷰는 M_ 컬럼만 렌더링) 자기 자신의 키로는
    //   항상 실패한다 — spRowsAll 전체에서 빌려온다(신규 SP 호출 없이 이미 fetch된 데이터 재사용).
    // 이번 주 월요일(YYYYMMDD) — Monthly 전개에서 지난 주를 거르는 기준. 그리드 isPastDynCol 과 같은 기준일이다.
    const thisMondayYmd = yyyymmddOf(thisWeekMonday());
    //   2026-10-13: 달력 시간축(axisRows)에서 먼저 채운다 — 값 없는 달도 컬럼이 서게 되면서 그 달의 주차를
    //   데이터 행에서 빌릴 수 없는 경우가 생겼다. 데이터 행 W_ 키는 종전처럼 합친다(달력과 다른 날짜 보존).
    const weeklyDatesByMonth = weeklyDatesByMonthOf(
      (sc.bucketType as BUCKET_TYPE) === BUCKET_TYPE.MONTHLY ? axisRows : undefined
    );
    if ((sc.bucketType as BUCKET_TYPE) === BUCKET_TYPE.MONTHLY) {
      for (const r of spRowsAll) {
        for (const k of Object.keys(r)) {
          if (!/^W_\d+$/.test(k)) continue;
          const d = k.slice(2);
          const ym = d.slice(0, 6);
          const list = weeklyDatesByMonth.get(ym);
          if (list) {
            if (!list.includes(d)) list.push(d);
          } else {
            weeklyDatesByMonth.set(ym, [d]);
          }
        }
      }
      for (const list of weeklyDatesByMonth.values()) list.sort(); // Grid dynBindings(246-263행)와 동일하게 정렬
    }

    // ⭐ LOC 주도 3쌍 전송 (AS-IS CellsUpdated: LOC 편집 시 형제 measure 를 환율 재계산해 함께 변경/전송).
    //   화면은 LOC measure 행만 편집 가능 → LOC 행을 그룹 대표로 삼아 LOC + KRW/USD/RTF 동시 emit.
    //   SP GROUP BY(key+CURRENCY) HAVING COUNT(*)<3 검증 통과 ("LOC값 확인 후 재저장" 거부 방지).
    const locRows = targetRows.filter(r => (r.MEASURE ?? '') === 'LOC');
    for (const locRow of locRows) {
      const isInsert = locRow.CRUD_TYPE === 'I';
      const kr = locRow as Record<string, unknown>;
      const div = toStr(kr.DIVISION_ID);
      const baseCur = toStr(kr.CURRENCY);
      const sibs = siblingsOf(locRow);
      for (const dk of collectDynKeys(locRow, isInsert)) {
        const rawLoc = kr[dk];
        // Insert 는 빈 셀 skip / Modify 는 변경 셀이므로 빈값=0 (AS-IS sPRICE="" → "0").
        if (isInsert && (rawLoc === undefined || rawLoc === '' || rawLoc === null)) continue;
        const locPrice =
          rawLoc === undefined || rawLoc === '' || rawLoc === null ? '0' : toStr(rawLoc);
        const monthAnchor = dk.slice(2); // W_yyyymmdd / M_yyyymmdd(월 1일) → yyyymmdd
        const yyyymm = monthAnchor.slice(0, 6);
        // ⭐ AS-IS Dsdm_Changed/SetExchangeValues 동등 백필 — Monthly 입력은 그 달의 실제 W_ 날짜
        //   전체로 분산 저장, Weekly 는 기존과 동일하게 자기 자신 1개만 사용.
        //   실제 주 날짜는 위에서 미리 union 해둔 weeklyDatesByMonth 에서 읽는다(이 행 자신의 W_
        //   키가 아니라 spRowsAll 전체에서 빌려온 값) — 신규 Insert 행도 동일하게 구제된다.
        //   이번 달 월 칸은 편집이 열리므로(그리드 isPastDynCol — 그 달 마지막 날 < 이번 주 월요일일 때만
        //   과거), 월 값을 전개할 때 이번 주 월요일보다 앞선 주(이미 지난 주)는 제외한다 — 과거 주 판가를
        //   덮어쓰지 않는다(2026-10-07 리포트). 그 달의 주가 전부 지난 경우는 월 칸 자체가 잠겨 여기 오지 않는다.
        const monthWeeks = weeklyDatesByMonth.get(yyyymm) ?? [];
        const targetDates =
          (sc.bucketType as BUCKET_TYPE) === BUCKET_TYPE.MONTHLY
            ? monthWeeks.filter(d => d >= thisMondayYmd)
            : [monthAnchor];
        if (targetDates.length === 0) {
          missingWeeklyMonths.add(yyyymm);
          continue;
        }

        for (const yyyymmdd of targetDates) {
          // LOC entry — price==0 → 'D' (AS-IS [E20240206-000758]: LOC 메져만 0 시 상태 D).
          const locFlag = locPrice === '0' ? 'D' : isInsert ? 'I' : 'M';
          pushEntry(kr, 'LOC', yyyymmdd, locPrice, locFlag);

          // 형제 measure (KRW/USD) — LOC 값 환율 재계산 (AS-IS GetExchangeRate).
          //   ⭐ RTF(RTF_SYS_RP) 제외 (AS-IS 실측 정합 2026-07-08): RTF 는 시스템 생성 measure(이동계획 판가)
          //   — 저장 대상 아님. GET SP 적재도 COLUMN_NAME <> 'RTF_SYS_RP' 필터로 제외해 저장해도 쓰레기 행.
          //   SAVE SP 3쌍 검증(HAVING COUNT(*) < 3)은 LOC/KRW/USD 3건으로 정확 충족.
          //   판정 = 환율 통화코드 집합(하드코딩 금지, 미로드 시 기존 동작 보존).
          for (const sib of sibs) {
            const sm = toStr((sib as Record<string, unknown>).MEASURE);
            if (!sm) continue;
            if (!isExchangeTargetMeasure(saveCurrencyCodes, sm, baseCur)) continue; // RTF 등 비통화 제외
            const sibRaw = (sib as Record<string, unknown>)[dk];
            const sibCur = sibRaw === undefined || sibRaw === null ? null : toStr(sibRaw);
            const sibPrice = getExchangeRate(erMap, div, baseCur, sm, yyyymm, locPrice, sibCur);
            // ^-delim 빈 토큰 방지 (AS-IS sPRICE "" → "0"). 형제는 LOC 가 아니므로 D 변환 없음.
            pushEntry(kr, sm, yyyymmdd, sibPrice === '' ? '0' : sibPrice, isInsert ? 'I' : 'M');
          }
        }
      }
    }

    // Monthly 백필 실패 — 잘못된 날짜(월 1일 합성값)로 저장하는 것보다 안전하게 막는다.
    //   신규 Insert 행도 spRowsAll union(weeklyDatesByMonth)에서 백필되므로 더 이상 항상 막히지
    //   않는다 — 조회 결과 자체가 0건(spRowsAll 빈 배열)일 때만 이 경로를 탄다(불가피한 한계로 수용 —
    //   조회 없이 신규 행만 저장하는 시나리오는 대상 외, 2026-09-09).
    if (missingWeeklyMonths.size > 0) {
      void setAlert({
        type: 'alert',
        content:
          t('MSG00618', '_저장 중 오류가 발생했습니다.') +
          ` (조회된 데이터가 없어 ${[...missingWeeklyMonths].join(', ')} 월의 실제 Weekly 날짜를 확인할 수 없습니다. 먼저 조회 후 다시 저장해주세요.)`,
      });
      return;
    }

    if (acc.activeFlag.length === 0) {
      void setAlert({ type: 'alert', content: t('LBL00667', 'No data to save.') });
      return;
    }

    const payload: Record<string, string> = {};
    for (const [k, arr] of Object.entries(acc)) payload[k] = arr.join('^');

    savingRef.current = true;
    setIsSaving(true);
    try {
      const res = await apiClient.post<Record<string, unknown>>(
        `/${MENU_ID}/main/SAVE/call-proc`,
        payload
      );
      // ⭐ false-success 차단 — 전역 responseErrorInterceptor 가 500(ORA 오류 등)을 reject 하지 않고
      //   error.response 를 그대로 resolve → 여기로 정상 도달함. status/code 로 실패를 직접 판별.
      //   (CODE≠0 검증거부는 전역 responseInterceptor 가 O_RESULT_CURSOR.MSG 로 throw → catch 처리.
      //    SP 검증 SELECT 의 MSG=V_DESCRIPTION 으로 실제 사유 표출 — 21/SP fix 참조.)
      if (res.status >= 400 || Number(res.data?.code)) {
        const reason =
          (res.data as { message?: string })?.message?.trim() ||
          t('MSG00618', '_저장 중 오류가 발생했습니다.');
        void setAlert({ type: 'alert', content: reason });
        return; // insertedRows/편집 유지 — 사용자가 수정 후 재저장
      }

      void setToast({ message: t('MSG00606', '_저장되었습니다.'), type: 'success' });
      // ⭐ 저장 후 재조회 시 신규 행이 SP 정렬 위치(Site/Project 순)로 이동 → "안 보임" 방지:
      //   저장한 첫 LOC 행 키를 기억해 재조회 데이터 로드 후 해당 행으로 scroll + select.
      const firstLoc = locRows[0];
      if (firstLoc) scrollTargetRef.current = groupKeyOf(firstLoc as Record<string, unknown>);
      // ⭐ AS-IS L1939 [PJ20200138] — SAVE SP O_RC1 = Range Rate 초과 리스트 → 팝업 표시 (저장은 완료 상태).
      const overRows: SalesPriceRangeRow[] =
        (res.data?.result as { o_rc1?: SalesPriceRangeRow[] })?.o_rc1 ??
        (res.data as { o_rc1?: SalesPriceRangeRow[] })?.o_rc1 ??
        [];
      if (overRows.length > 0) {
        setRangeRows(overRows);
        setOpenRange(true);
      }
      clearInsertedRows();
      editTrackerRef.current?.clearChanges(); // 편집 추적 reset (재조회 전)
      refetch?.();
    } catch (e) {
      const msg = e instanceof Error ? e.message : t('MSG00618', '_저장 중 오류가 발생했습니다.');
      void setAlert({ type: 'alert', content: msg });
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  // Button 10대 = CRUD 6 + Search Aux 4 (룰 25 §1.5.1, §1.5.3)
  //   F5 Search / F7 Save / F8 Insert / F9 Delete / Excel (SubTitle 자동)
  //   F3 Sort / F4 Filter (자동 — `allowSorting=true` + `gridFilter` ref 생략)
  //   F6 Condition / F10 Reset Condition (SubTitle DefaultButtonActions 자동 활성 — DMF0020 은 SalesFuturePrice01Form 조회조건 form 있음)
  //   F2 Edit: HotkeyConfig 미지원 (`_F2_Unused`) → actionBar 의 Edit 버튼으로 별도 노출
  // ui-dynamic-property-management §3.2 — hasButton 조건부 callback (admin USE_YN / USER_GR 권한 미부여 시 자동 숨김)
  // ⭐ Insert/Delete/Save 는 편집가능 division(메타 LOOKUP 구동, 82만) 일 때만 활성 — 그 외 미표시 (하드코딩 제거).
  const hotkeyConfig: HotkeyConfig = {
    search: hasButton('SEARCH') ? handleSearch : false,
    insert: hasButton('INSERT') && editable ? handleInsert : false,
    // Save 는 시트 단위 — 메뉴 단위면 팝업 시트(exchange/priceBatch 등) SAVE 와 합쳐져 group menu 에서
    //   main SAVE 만 꺼도 버튼이 남는다(저장은 main/SAVE 로 간다).
    save: hasButton('SAVE', SHEETS.MAIN) && editable ? handleSave : false,
    delete: hasButton('DELETE') && editable ? handleDelete : false,
    manual: false,
    upload: false,
  };

  // SP P_DMF0020_GET_SCM_MST_FUTURE_PRICE_M 결과 — wide format (28 fixed cols + 동적 W_/M_)
  // PIVOT 이 DB 단에서 처리되어 클라이언트 측 변환 불필요
  // ⭐ 성능(2026-07-08 사용자 보고: SP 1~3초 vs 화면 표시 지연) — spRows/rows 참조 안정화(useMemo).
  //   구현: 매 렌더 새 배열 생성 → memo(DataGrid) 무력화 → 페이지가 리렌더될 때마다(토스트/isFetching/
  //   콤보·메타 도착 등 조회 1회에 10회+) wrapper 가 itemsSource(CollectionView 재생성) +
  //   columnGroups(전체 컬럼 트리 재구축) 를 반복 재적용 → 수 초 소모. 데이터 실제 변경 시에만 재바인딩되도록 고정.
  const spRows = useMemo<FuturePriceRow[]>(
    () => (data as { o_rc1?: FuturePriceRow[] })?.o_rc1 ?? [],
    [data]
  );
  const rows = useMemo<FuturePriceRow[]>(() => [...insertedRowsRef.current, ...spRows], [spRows]);

  // ⭐ 저장 후 재조회 데이터 로드 시 방금 저장한 행으로 scroll + select
  //   (신규 행이 그리드 맨 위 → 저장/재조회 후 SP 정렬 위치로 이동해 "안 보임"으로 인지되는 문제 해소.
  //    feedback_recently_added_loadedrows_pattern — 데이터 로드 후 1 frame 뒤 스크롤.)
  useEffect(() => {
    const target = scrollTargetRef.current;
    if (!target) return;
    const spRowsNow = (data as { o_rc1?: FuturePriceRow[] })?.o_rc1 ?? [];
    if (spRowsNow.length === 0) return;
    const idx = spRowsNow.findIndex(r => groupKeyOf(r as Record<string, unknown>) === target);
    scrollTargetRef.current = null;
    if (idx < 0) return;
    requestAnimationFrame(() => {
      const g = gridRef.current;
      if (!g) return;
      try {
        // itemsSource = [...insertedRows(저장 후 빈 배열), ...spRows] → grid row index == idx.
        g.select(idx, 0);
        g.scrollIntoView(idx, 0);
        // 전체 다시 그리기를 다시 건다 — select/scrollIntoView 의 부분 다시 그리기가 재조회 뒤 예약돼 있던
        //   전체 다시 그리기를 덮어 updatedLayout 이 돌지 않았다. 그러면 헤더 높이 정리(applyHeaderHeight)와
        //   공용 DataGrid 의 TopLeft 머지 보강이 빠져 헤더가 48×3 으로 남고 고정 칸 이름이 안 보였다
        //   (사용자 실측 2026-10-14 — 깨진 상태 heights 48/48/48 · HierarchicalMergeManager,
        //   휠 후 16/16/16 · TopLeftMergeManager). 휠 스크롤이 고치던 것과 같은 invalidate 다.
        g.invalidate();
      } catch {
        /* grid rebuild race */
      }
    });
  }, [data]);

  return (
    <>
      <MainTitle
        title={title}
        menuId={MENU_ID}
        openSearchArea={openSearchArea}
        toggleOpenSearchArea={setOpenSearchArea}
      />

      {openSearchArea && (
        <SalesFuturePrice01Form
          onSearch={handleSearch}
          onVersionOpen={() => setOpenVersion(true)}
          hasInsertRows={insertedRowCount > 0}
        />
      )}

      <SubTitle
        menuId={MENU_ID}
        grid={gridRef}
        gridFilter={gridFilterRef}
        dataCount={rows.length}
        excelFileName='SalesFuturePrice'
        useHotkey={true}
        hotkeyConfig={hotkeyConfig}
        searchParam={sc}
        customButtons={[
          // 기능 버튼 순서 = Exchange Rate → Column Setting → Price Batch Input (사용자 요구 2026-07-01).
          {
            // Exchange Rate — 공용 IcExchangeRate 아이콘(@foundation/assets). 차주 환율 버튼도 동일 아이콘 사용 가능.
            label: t('LBL00661', 'Exchange Rate'),
            title: t('LBL00661', 'Exchange Rate'),
            action: () => setOpenExchange(true),
            iconComponent: <IcExchangeRate />,
            buttonLabel: '',
          },
          {
            // Column Setting — 공용 Grid Column Setup 아이콘(↔ + 상/하 분할 2컬럼). @foundation/assets IcGridColumnSetup.
            label: t('LBL00605', 'Column Setting'),
            title: t('LBL00605', 'Column Setting'),
            action: () => setOpenTitleSet(true),
            iconComponent: <IcGridColumnSetup />,
            buttonLabel: '',
          },
          // Price Batch Input - 편집가능 division(현행 82)에서만 노출. 편집제약 division(40/81 계열)은
          //   셀 편집/Insert/Delete/Save 가 모두 막혀 있으므로 일괄입력 진입점도 함께 숨긴다.
          //   팝업 저장은 main/SAVE 로 가므로 main 시트 SAVE 권한(시트 단위)이 없으면 숨긴다.
          ...(editable && hasButton('SAVE', SHEETS.MAIN)
            ? [
                {
                  label: t('LBL01274', '_Price Bulk Input'),
                  title: t('LBL01274', '_Price Bulk Input'),
                  action: () => setOpenBatch(true),
                },
              ]
            : []),
        ]}
      />

      {/* SP P_DMF0020_GET_SCM_MST_FUTURE_PRICE_M (wide format, 28 fixed + 동적 W_/M_)
          ⚠️ 로딩 시에도 grid 를 언마운트하지 않음 — 재마운트 시 헤더높이(#93)/LOC backcolor/머지 효과가
             타이밍 문제로 깨짐(조회·저장 후 144 회귀 사고, 2026-06-27). 로딩 표시는 SubTitle Loading toast 로 대체. */}
      <SalesFuturePrice01Grid
        rows={rows}
        gridRef={gridRef as never}
        gridFilterRef={gridFilterRef}
        editTrackerRef={editTrackerRef}
        divisionId={sc.divisionId}
        editable={editable}
        isCurrentVersion={isCurrentVersion}
        bucketType={sc.bucketType as BUCKET_TYPE}
        staticColumns={staticColumns[SHEETS.MAIN]}
        staticMeasures={staticMeasures[SHEETS.MAIN]}
        exchangeRateMap={exchangeRateMap}
        siteEndCustomerMap={siteEndCustomerMap}
        periodBindings={periodBindings}
        onPopupCellDblClick={handlePopupCellDblClick}
        onInsertKeyEdited={handleInsertKeyEdited}
      />

      {/* POPUP 6종 */}
      <ExchangeRateModal
        open={openExchange}
        modalClose={() => setOpenExchange(false)}
        defaultDivision={sc.divisionId}
        defaultPeriod={exchangeDefaultPeriod}
        // DMF0020_01: User Define 환율 저장 = 편집 가능 사업부(82) && exchange 시트 SAVE 권한
        //   (행별 EDIT_YN 은 팝업이 다시 본다). 저장 프로시저는 82 만 받는다.
        canSave={editable && sc.divisionId === DIVISION.POWER && hasButton('SAVE', SHEETS.EXCHANGE)}
        // 저장 후 닫으면 메인을 다시 조회한다 — 프로시저가 82 판가(KRW · USD)와 매출계획 금액을 다시 계산했고,
        //   LOC 입력 시 형제 환산에 쓰는 환율 데이터도 바뀌었다. 조회 전(filters 없음)이면 메인은 건너뛴다.
        onSavedClose={() => {
          void refetchExchange?.();
          // 환율이 바뀌었으므로 메인은 항상 다시 조회한다 — 저장 안 한 메인 수정은 버려진다(사용자 결정
          //   2026-11-11: 팝업에서 환율을 바꿨으면 새 값으로 덮어쓰는 게 맞다). 조회 전(filters 없음)이면 건너뛴다.
          if (filters[SHEETS.MAIN]) void refetch?.();
        }}
      />
      <PriceBatchInputModal
        open={openBatch}
        modalClose={() => setOpenBatch(false)}
        defaultDivision={sc.divisionId}
        defaultPeriod={{ start: sc.startYyyymmdd, end: sc.endYyyymmdd }}
        // 메인 조회조건 이월 (사용자 요구 2026-08-23) — 팝업 오픈 시 Sales Site / Project 초기값.
        defaultSalesSite={sc.scmSiteIds}
        defaultProjectCodes={sc.projectCodes}
        // End Customer 는 초기값이 아니라 팝업 Sales Site 콤보의 목록 구성 조건이다
        //   (AS-IS :2377 이 이 값을 팝업으로 넘겨 SiteByEndCustomer 를 부른다).
        defaultEndCustomer={sc.endCustomers}
        onSaveResult={() => refetch?.()}
        // AS-IS — 일괄 저장 후 허용범위 초과분은 메인이 가진 Range Rate 팝업으로 표시.
        onRangeOver={over => {
          setRangeRows(over);
          setOpenRange(true);
        }}
      />
      <SalesPriceVersionModal
        open={openVersion}
        modalClose={() => setOpenVersion(false)}
        defaultDivision={sc.divisionId}
        // 표기 흔들림 방어 — 정본('Current')으로 접어 담는다(normalizeVersionIds 주석 참조).
        onApply={vIds => setSearchCondition({ versionId: normalizeVersionIds(vIds) })}
      />
      {/* 저장 후 Range Rate 초과 리스트 (AS-IS DMF0020_SalesPriceRangePopUp — SAVE O_RC1) */}
      <SalesPriceRangeModal
        open={openRange}
        modalClose={() => setOpenRange(false)}
        rows={rangeRows}
        // AS-IS 메인 .cs L1949 — 팝업이 닫힌 뒤 FindData() 재조회.
        onSaved={() => refetch?.()}
      />
      {/* 컬럼 표시 설정 — 공용 ColumnLayoutModal (표시/순서 + Width / Cell·Text Color 개인화). */}
      <ColumnLayoutModal
        open={openTitleSet}
        modalClose={() => setOpenTitleSet(false)}
        menuId={MENU_ID}
        // admin SHEET_NAME(AS-IS 'Sales Price')로 컬럼 메타 조회 — 메인 그리드와 동일 소스 (SHEET_NAME 불변).
        sheetName={ADMIN_SHEET_NAME[SHEETS.MAIN] ?? SHEETS.MAIN}
        // 저장(saveTitleSet)·그리드 복원(fetchUserColumnLayout)과 반드시 같은 columnType('C').
        //   종전 'main' 은 저장('C')과 달라, 저장은 성공해도 팝업 재조회가 그 행을 못 찾아
        //   개인화(예: Model Type/Model Name/Nick Name 표시)가 매번 원복됐다. sales-plan 2026-07-29 동일 교정.
        columnType={TITLESET_COLUMN_TYPE}
        divisionId={sc.divisionId}
        fallbackColumns={MAIN_COLUMNS.map(c => ({ key: c.key, header: c.header, width: c.width }))}
        // ⭐ 재진입 복원 — 현재 grid 상태(개인화 반영본).
        initialSettings={columnLayoutSettings}
        // ⭐ Default 버튼 원복 기준 — 개인화 적용 전 admin 메타 원본(Save 로 mutate 안 됨).
        defaultSettings={columnLayoutDefaults}
        onSave={settings => {
          // (0) 설정이 바뀌었으므로 이전 조회 rows 는 무효 — 그리드부터 비운다.
          clearGridOnSettingChange();
          // (1) 로컬 즉시 반영 — store 가 visible + 순서 + width + 색을 staticColumns 에 적용 → grid 즉시 갱신.
          applyColumnLayout(
            SHEETS.MAIN,
            settings.map(s => ({
              colNm: s.COLUMN_NAME,
              visible: s.USER_FLAG === 'Y',
              width: s.COL_WIDTH,
              cellColor: s.CELL_COLOR,
              textColor: s.TEXT_COLOR,
              order: s.SORT_ORDER_NO,
            }))
          );
          // (2) titleSet 영구 저장 — 표시 column + 순서 + 폭/색.
          const visible = settings.filter(s => s.USER_FLAG === 'Y');
          void saveTitleSet({
            menuId: MENU_ID,
            // ⚠️ 팝업이 조회에 쓰는 값과 동일해야 한다 — 상수 한 곳에서만 가져온다.
            sheetName: TITLESET_SHEET,
            columnType: TITLESET_COLUMN_TYPE,
            rows: visible.map((s, i) => ({
              name: s.COLUMN_NAME,
              sortOrderNo: i + 1,
              colWidth: s.COL_WIDTH,
              cellColor: s.CELL_COLOR,
              textColor: s.TEXT_COLOR,
            })),
          }).then(ok => {
            // 실패를 조용히 삼키면 '저장했는데 재진입 시 원복' 과 구분이 안 된다 — 반드시 알린다.
            if (!ok) {
              void setAlert({
                type: 'alert',
                content: t('MSG00618', '_An error occurred while saving.'),
              });
              return;
            }
            // ⭐ 팝업 titleSet 조회 캐시 무효화 (필수). 전역 staleTime=Infinity 라 invalidate 없이는
            //   재조회가 아예 안 일어나고, buildInitialRows 는 BE 응답을 화면 상태보다 우선하므로
            //   저장 전 값이 그대로 이겨서 재진입 시 원복된 것처럼 보인다.
            //   팝업 query 의 tabId = MENU_ID 이므로 이 prefix 로 매칭된다.
            void queryClient.invalidateQueries({ queryKey: [MENU_ID] });
            // 저장 즉시 컬럼 재세팅 (sales-plan/mkt-fcst 동일 정책). fetchStaticColumns 가
            //   방금 applyColumnLayout 이 보관한 userColumnLayout 을 서버 메타에 재적용하며
            //   staticColumns 를 새 배열로 set 한다 → 그리드 컬럼이 그 자리에서 재세팅된다.
            //   이 호출이 없으면 applyColumnLayout 만으로는 반영이 늦어 Search 를 눌러야 컬럼이 바뀐다.
            void fetchStaticColumns(sc.divisionId); // divisionId → SP 서버측 DIVISION_ID 필터
          });
        }}
      />
      {/* Insert row popup — PROJECT (AS-IS .cs L2040 cellTypeImage + L2092/L2094 자동 채움) */}
      <ProjectByDivisionModal
        open={openProject}
        modalClose={() => setOpenProject(false)}
        setSelectedValue={(projectCode, projectName, projectStatus, bizTypeName) => {
          if (!popupGroupId) return;
          // AS-IS L2049 LoopByDtMeasureCount — 같은 INSERT_GROUP_ID 의 4 measure row 동기화
          // AS-IS L2092 ProjectStatus LockRange2(true) — popup 선택 시 자동 채움
          // AS-IS L2094 BizTypeName LockRange2(true) — popup 선택 시 자동 채움
          updateInsertedGroup(popupGroupId, {
            PROJECT_CODE: projectCode,
            PROJECT_NAME: projectName ?? '',
            PROJECT_STATUS: projectStatus ?? '',
            BIZ_TYPE_NAME: bizTypeName ?? '',
            // 상위(Project) 변경 → 하위 Model / Team 은 옛 컨텍스트라 비운다 (사용자가 Model 재선택 시 Team 재매핑).
            //   Project 팝업 선택은 cellEditEnded 를 경유하지 않으므로 GRID_CASCADE_CLEAR 가 안 걸린다 —
            //   여기서 직접 비운다 (Business Plan 비40 Project 팝업 콜백이 ITEM_ID 등을 비우는 것과 동일).
            ITEM_ID: '',
            ITEM_NAME: '',
            ITEM_CLASS_NAME: '',
            NICK_NAME: '',
            MDL_GR: '', // DMF0020_01: Model Group 은 Model 에서 나오므로 함께 비운다
            DEPT_ID: '',
          });
          // Model 이 비었으므로 앞서 받아 채운 Model Group 판가를 걷는다.
          void fillInsertedGroupPrice(popupGroupId);
        }}
        preSearchParams={
          {
            // ⭐ cascade — 클릭 행의 상위 셀 값 (AS-IS Form_Load(false, div, team, endCust, site, project) L3259)
            divisionId: cellStr(popupRow?.DIVISION_ID) || sc.divisionId,
            deptId: cellStr(popupRow?.DEPT_ID) || 'ALL',
            endCustomer: cellStr(popupRow?.END_CUSTOMER) || 'ALL',
            salesSite: cellStr(popupRow?.SCM_SITE_ID) || 'ALL',
            projectCode: cellStr(popupRow?.PROJECT_CODE),
            etc: 'N',
          } as never
        }
        callFromCell={true}
      />

      {/* Insert row popup — ITEM (AS-IS .cs L2044 cellTypeImage) */}
      <ItemByDivisionModal
        open={openItem}
        modalClose={() => setOpenItem(false)}
        setSelectedValue={(
          itemIds,
          itemName,
          itemClass,
          nickName,
          _itemType,
          deptId,
          _deptName,
          _endCustomer,
          _scmSiteId,
          _projectCode,
          currency
        ) => {
          if (!popupGroupId) return;
          // 공용 Model 팝업은 여러 줄을 고르면 ITEM_ID 를 쉼표로 이어 보낸다. 이 셀은 Model 한 건만
          //   받는 자리라 맨 위 행 하나만 쓴다 (DMF0005 와 같은 방식, 2026-10-14 사용자 요청).
          //   주의: 팝업은 여러 줄 선택이면 Team·Currency 를 넘기지 않으므로 그 두 칸은 빈 값이 된다.
          const itemId = itemIds?.split(',')[0] ?? '';
          // DMF0020_01 82: Model Group = 고른 Model 앞 12자리. Model 팝업(COM0008)은 MDL_GR 을 돌려주지 않고,
          //   82 SCM_MST_SITE_ITEM 은 49,268행 전부 MDL_GR = SUBSTR(ITEM_ID,1,12) 다(2026-11-10 재확인, 불일치 0).
          //   대표 모델 여부(PRC_RPSN)는 채우지 않는다 — 저장 후 재조회에서 프로시저가 붙인다(사용자 결정 2026-11-10).
          const mdlGr =
            cellStr(popupRow?.DIVISION_ID || sc.divisionId) === DIVISION.POWER
              ? itemId.slice(0, 12)
              : '';
          // ⭐ Team 자동 매핑 — Sales Site + Project + Item(Model) 이 모두 결정된 시점.
          //   ItemByDivisionModal(COM0008) 이 선택 행의 SCM_MST_SITE_ITEM.DEPT_ID 를 반환한다(인자 6).
          //   팝업은 클릭 행의 Sales Site + Project 로 이미 필터되어 있어 (Site+Project+Item) 기준 Team 이다.
          //   Business Plan div40 Model 팝업 콜백(BusinessPlanModals)이 DEPT_ID40 을 채우는 것과 동일 패턴.
          //   deptId 미반환(다건 선택 등)이면 '' 로 비워 stale Team 을 남기지 않는다(사용자 요구).
          updateInsertedGroup(popupGroupId, {
            ITEM_ID: itemId,
            ITEM_NAME: itemName ?? '', // Model Name
            ITEM_CLASS_NAME: itemClass ?? '', // Model Type
            NICK_NAME: nickName ?? '', // ⭐ Nick Name (AS-IS DefColumns.NICK_NAME)
            MDL_GR: mdlGr, // DMF0020_01: Model Group (82 만)
            DEPT_ID: deptId ?? '', // Team (SCM_MST_SITE_ITEM.DEPT_ID — 자동 매핑, 직접 입력 불가)
            // Currency — AS-IS spdMain_CellClick(.cs L2735~2736)이 팝업 popItem.currency 를 묶음(메저) 4행
            //   CURRENCY 에 SetTextCellsToRowSpanRange 로 넣는 것 1:1. 팝업(COM0008 o_rc1.CURRENCY)이 돌려주는
            //   값을 그대로 쓰며, 비어 있으면 AS-IS 와 같이 빈 값이 들어가 사용자가 직접 고른다
            //   (2026-10-07 리포트 — 종전엔 Currency 를 안 넘겨 신규 행이 항상 빈 값이었다).
            CURRENCY: currency ?? '',
          });
          // 팝업 선택은 Grid cellEditEnded 를 거치지 않는다 — 키가 다 찼으면 여기서 Model Group 판가를 받는다.
          void fillInsertedGroupPrice(popupGroupId);
        }}
        preSearchParams={
          {
            // ⭐ cascade — 클릭 행의 상위 셀 값 (AS-IS Form_Load(false, ..., project, itemId) L3293)
            divisionId: cellStr(popupRow?.DIVISION_ID) || sc.divisionId,
            deptId: cellStr(popupRow?.DEPT_ID) || 'ALL',
            endCustomer: cellStr(popupRow?.END_CUSTOMER) || 'ALL',
            salesSite: cellStr(popupRow?.SCM_SITE_ID) || 'ALL',
            projectCode: cellStr(popupRow?.PROJECT_CODE),
            itemId: cellStr(popupRow?.ITEM_ID),
          } as never
        }
        callFromCell={true}
      />
      {/* 저장 진행중 오버레이(원형 스피너) — mkt-fcst/sales-plan 과 동일 패턴. handleSave 의
          setIsSaving(true/false) 를 그대로 open 에 연결한다. */}
      <ProgressIndicator shape='circular' placement='parent' open={isSaving} />
    </>
  );
};
