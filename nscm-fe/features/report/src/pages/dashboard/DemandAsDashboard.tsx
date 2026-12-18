import { useCallback, useEffect, useMemo, useState } from 'react';

import { apiClient } from '@foundation/apis';
import type { PageProps } from '@foundation/models';
import { useMutation, useQueryClient } from '@foundation/query-client';
import { useTabBtnPermissions, useTabComboQueries, useTabProcQuery } from '@shared/hooks';
import { useMessageStore, useSessionStore } from '@shared/stores';

import { AiModelAdjModal } from './components/AiModelAdjModal';
import { AiResultUploadModal } from './components/AiResultUploadModal';
import { CoverMonthChart } from './components/CoverMonthChart';
import { DashboardHeader } from './components/DashboardHeader';
import { DemandForecastChart } from './components/DemandForecastChart';
import { ExcessStatus } from './components/ExcessStatus';
import { ForecastInfo } from './components/ForecastInfo';
import { InventoryProjectionChart } from './components/InventoryProjectionChart';
import { KpiSummary } from './components/KpiSummary';
import { MapeChart } from './components/MapeChart';
import { ProductStatusGrid } from './components/ProductStatusGrid';
import { RiskHeatMap } from './components/RiskHeatMap';
import { useDivisionOptions } from './components/useDivisionOptions';
import {
  AI_UPLOAD_BTN,
  AI_UPLOAD_DATE_COLUMNS,
  AI_UPLOAD_SHEETS,
  COMBO,
  MENU_ID,
  SHEETS,
} from './demand-as-dashboard.constants';
import { buildBaseFilters } from './demand-as-dashboard.filters';
import styles from './DemandAsDashboard.module.scss';
import { useDemandAsDashboardStore } from './useDemandAsDashboardStore';

// DMF0084 (Demand > Demand AS Dashboard) — 무스크롤 고정 레이아웃.
//   조회조건(기준월/BizType/OEM)은 스토어가 들고, buildBaseFilters 로 proc 요청(baseFilters)을 만든다.
//   각 위젯은 자기 필터로 useTabProcQuery 조회 → <widget>.map.ts 로 변환해 렌더한다(PKG_DMF0084 실데이터).
//   필터 객체는 useMemo 로 참조를 고정한다(useTabProcQuery 가 filters 를 참조 비교해 재조회하므로).
//   헤더 콤보(기준월/BizType/OEM)는 선택만 draft 에 담고 새로고침에서 한 번에 적용(applied)한다.
//   차트 제품 드롭다운은 선택 즉시 applied(demandProduct·invProduct) 반영 → 그 위젯만 재조회한다
//     (nickName=P_NICK_NAME 서버 필터, filters.nickName 변경 → queryKey 바뀌어 React Query 가
//      해당 위젯만 refetch. 다른 위젯 queryKey 는 그대로라 영향 없음. 본 제품 재선택은 캐시로 즉시).
const str = (v: unknown): string =>
  typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '';

export const DemandAsDashboard = ({ tabId }: PageProps<MENU_ID>) => {
  const searchParams = useDemandAsDashboardStore(state => state.searchParams);
  const setSearchParams = useDemandAsDashboardStore(state => state.setSearchParams);

  // 헤더 콤보가 편집하는 draft. 표시는 draft, 조회는 applied 로 분리해 선택이 즉시 재조회로 새지 않게 한다.
  //   (제품 드롭다운은 batch 하지 않고 아래 demandProduct·invProduct applied 상태로 즉시 반영한다.)
  //   baseYear 는 기준 주차 목록을 거르는 용도라 proc 로 보내지 않는다 — draft 에만 두고 baseMonth 에서 유도한다.
  const [draft, setDraft] = useState({
    div: searchParams.div ?? '',
    baseYear: searchParams.baseMonth.slice(0, 4),
    baseMonth: searchParams.baseMonth,
    bizType: searchParams.bizType,
    oem: searchParams.oem,
  });

  // 기준년도가 비어 있으면(최초 진입) 당해 년도로 시드한다(화면설계서 기본값).
  //   저장된 주차가 있으면 위 useState 가 그 주차의 연도로 이미 채운다.
  useEffect(() => {
    if (!draft.baseYear) setDraft(prev => ({ ...prev, baseYear: String(new Date().getFullYear()) }));
  }, [draft.baseYear]);

  // Div 시드 — 옵션(MyDivision 권한 중 대상 사업부)이 로드되면 선택값이 목록에 없을 때 첫 항목으로 맞춘다.
  //   applied 도 같이 맞춰 첫 조회가 선택한 Div 로 나가게 한다. 권한이 없으면(빈 목록) 공란으로 비워 조회하지 않는다.
  const divOptions = useDivisionOptions();
  useEffect(() => {
    if (!divOptions.length) {
      if (draft.div) setDraft(prev => ({ ...prev, div: '' }));
      if (searchParams.div) setSearchParams({ div: '' });
      return;
    }
    const has = (v: string | undefined) => divOptions.some(o => o.value === v);
    if (!has(draft.div)) setDraft(prev => ({ ...prev, div: divOptions[0].value }));
    if (!has(searchParams.div)) setSearchParams({ div: divOptions[0].value });
  }, [divOptions, draft.div, searchParams.div, setSearchParams]);

  // 기준년도 = DM_AS_FCST_BASE_YEAR(@divisionId), 기준주차 = DM_AS_FCST_BASE_WEEK(@year=기준년도).
  //   주차 콤보는 기준년도가 바뀌면 그 연도로 재조회된다(queryKey 에 year 포함).
  //   CODE=주차 월요일(YYYYMMDD), NAME='YYYY-MM-DD (W##)'. 라벨은 '기준주차'.
  const [yearRows, weekRows] = useTabComboQueries({
    filters: [
      { comboId: COMBO.BASE_YEAR, divisionId: draft.div },
      { comboId: COMBO.BASE_WEEK, year: draft.baseYear },
    ],
    enabled: Boolean(draft.baseYear && draft.div),
  });
  // 수요 예측 추이·재고 전망·예측 정확도(단일)·Cover Month 추이(다중) 제품 콤보(DM_AS_FCST_NICK_NAME)
  //   — 조회에 적용된(applied) Div 기준. 제품 선택은 즉시 조회되므로 applied 와 맞춘다.
  const [nickNameRows] = useTabComboQueries({
    filters: [{ comboId: COMBO.NICK_NAME, divisionId: searchParams.div }],
    enabled: Boolean(searchParams.div),
  });
  const nickNameOptions = useMemo(
    () => (nickNameRows ?? []).map(r => str(r.CODE)).filter(Boolean),
    [nickNameRows]
  );
  const baseYearOptions = useMemo(
    () => (yearRows ?? []).map(r => ({ label: str(r.NAME) || str(r.CODE), value: str(r.CODE) })),
    [yearRows]
  );
  const weekOptions = useMemo(
    () => (weekRows ?? []).map(r => ({ label: str(r.NAME) || str(r.CODE), value: str(r.CODE) })),
    [weekRows]
  );
  // 선택한 기준주차가 당주(CURR_YN='Y')인지 — 과거 주차는 수정 불가라 Excel Form·Excel Upload·Sync 를 비활성화한다.
  const isCurrWeek = useMemo(
    () => (weekRows ?? []).some(r => str(r.CODE) === draft.baseMonth && str(r.CURR_YN) === 'Y'),
    [weekRows, draft.baseMonth]
  );

  // 기준년도를 바꾸면 기준 주차를 비운다 — 새 연도 주차가 로드되면 아래 시드가 최신 주차(0번)로 채운다.
  const handleBaseYearChange = useCallback((year: string) => {
    setDraft(prev => ({ ...prev, baseYear: year, baseMonth: '' }));
  }, []);

  // 주차 로드 후 시드 — draft 주차가 현재 연도 목록에 없으면 최신 주차(0번)로 맞춘다.
  //   applied 주차가 공란(최초 진입)이면 applied 도 같이 세팅해 첫 조회가 바로 나가게 한다.
  useEffect(() => {
    if (!weekOptions.length) return;
    if (weekOptions.some(o => o.value === draft.baseMonth)) return;
    const latest = weekOptions[0].value;
    setDraft(prev => ({ ...prev, baseMonth: latest }));
    if (!searchParams.baseMonth) setSearchParams({ baseMonth: latest });
  }, [weekOptions, draft.baseMonth, searchParams.baseMonth, setSearchParams]);

  // 조회조건 → proc 요청 파라미터. applied(searchParams) 변경 시에만 재계산되어 재조회 트리거가 된다.
  const baseFilters = useMemo(() => buildBaseFilters(searchParams), [searchParams]);

  // 위젯 필터 객체는 참조가 안정적이어야 한다 — useTabProcQuery 가 filters 를 참조 비교해
  //   재조회를 트리거하므로, 매 렌더 새 객체를 주면 무한 재조회 루프가 된다. useMemo 로 고정한다.
  const forecastFilters = useMemo(
    () => ({ yyyymmdd: baseFilters.yyyymmdd }),
    [baseFilters.yyyymmdd]
  );

  // 차트별 제품 드롭다운(applied) → nickName 필터. 선택 즉시 여기에 반영돼 그 위젯만 재조회된다(방식 A).
  const [demandProduct, setDemandProduct] = useState('');
  const [invProduct, setInvProduct] = useState('');

  // 수요 예측 추이·재고 전망 제품 기본값 = 콤보 첫 항목(DISPLAY_SEQ 순). 현재 선택이 목록에 없을 때만 시드한다.
  useEffect(() => {
    if (!nickNameOptions.length) return;
    if (!nickNameOptions.includes(demandProduct)) setDemandProduct(nickNameOptions[0]);
    if (!nickNameOptions.includes(invProduct)) setInvProduct(nickNameOptions[0]);
  }, [nickNameOptions, demandProduct, invProduct]);

  const demandFilters = useMemo(
    () => ({ ...baseFilters, nickName: demandProduct }),
    [baseFilters, demandProduct]
  );

  const inventoryFilters = useMemo(
    () => ({ ...baseFilters, nickName: invProduct }),
    [baseFilters, invProduct]
  );

  // Cover Month 추이 제품 — 다중선택(콤마 CODE, 'ALL'=전체), 기본 ALL(화면설계서). 선택 즉시 그 위젯만 재조회.
  const [coverProducts, setCoverProducts] = useState('ALL');
  const coverFilters = useMemo(
    () => ({ ...baseFilters, nickName: coverProducts }),
    [baseFilters, coverProducts]
  );

  // 예측 정확도 제품 — 단일 선택(사용자 결정 2026-12-07). 기본값 = 콤보 첫 항목.
  const [mapeProduct, setMapeProduct] = useState('');
  useEffect(() => {
    if (nickNameOptions.length && !nickNameOptions.includes(mapeProduct)) {
      setMapeProduct(nickNameOptions[0]);
    }
  }, [nickNameOptions, mapeProduct]);
  const mapeFilters = useMemo(
    () => ({ ...baseFilters, nickName: mapeProduct }),
    [baseFilters, mapeProduct]
  );

  // KPI 요약 제품 — 단일 선택, Forecast Accuracy 카드에만 적용(사용자 결정 2026-12-09). 기본값 = 콤보 첫 항목.
  const [kpiProduct, setKpiProduct] = useState('');
  useEffect(() => {
    if (nickNameOptions.length && !nickNameOptions.includes(kpiProduct)) {
      setKpiProduct(nickNameOptions[0]);
    }
  }, [nickNameOptions, kpiProduct]);
  const kpiFilters = useMemo(
    () => ({ ...baseFilters, nickName: kpiProduct }),
    [baseFilters, kpiProduct]
  );

  // 「최근 업데이트」 — P_DMF0084_GET_LAST_UPDATE(사업부·기준주차): 집계 배치 일시·AI 수신 일시 중 늦은 값.
  //   queryKey 선두가 tabId 라 조회(handleRefresh)·SYNC·업로드 저장 뒤 invalidateQueries([tabId]) 때 함께 다시 부른다.
  const lastUpdateFilters = useMemo(
    () => ({ divisionId: baseFilters.divisionId, yyyymmdd: baseFilters.yyyymmdd }),
    [baseFilters.divisionId, baseFilters.yyyymmdd]
  );
  const { data: lastUpdateData } = useTabProcQuery<MENU_ID, typeof SHEETS.LAST_UPDATE>({
    menuId: MENU_ID,
    sheetName: SHEETS.LAST_UPDATE,
    tabId,
    filters: lastUpdateFilters,
    enabled: Boolean(lastUpdateFilters.yyyymmdd && lastUpdateFilters.divisionId),
  });
  // 그 기준주차에 집계·수신 기록이 없으면 '-'
  const lastUpdated = str(lastUpdateData?.o_rc1?.[0]?.LAST_UPDATE_DTTM) || '-';

  // 새로고침 — 헤더 draft 선택을 applied 에 한 번에 반영하고, 이 탭의 모든 위젯 쿼리를 무효화해
  //   재조회한다(queryKey 선두가 tabId). 선택이 그대로여도(무변경 새로고침) invalidate 로 갱신된다.
  //   (제품은 선택 즉시 적용되므로 여기서 다시 반영하지 않는다.)
  const queryClient = useQueryClient();
  const handleRefresh = useCallback(() => {
    setSearchParams({
      div: draft.div,
      baseMonth: draft.baseMonth,
      bizType: draft.bizType,
      oem: draft.oem,
    });
    void queryClient.invalidateQueries({ queryKey: [tabId] });
  }, [queryClient, tabId, draft, setSearchParams]);

  // 버튼 권한(동적) — Sync(집계 새로고침)=SYNC, Excel 업로드/폼=UPLOAD 로 게이트한다.
  const { hasButton } = useTabBtnPermissions({ menuId: MENU_ID });

  // AI Model 조정 팝업 — 시트 aiModelAdj 의 SEARCH 권한이 있을 때만 버튼을 표시한다(사용자 지시 2026-12-11).
  //   Div 가 공란(권한 없음)이면 팝업·엑셀·Sync 를 막는다 — 조회할 사업부가 없다.
  const [openAiModelAdj, setOpenAiModelAdj] = useState(false);
  const canAiModelAdj = hasButton('SEARCH', SHEETS.AI_MODEL_ADJ) && Boolean(draft.div);
  const canExcelUpload = hasButton('UPLOAD') && Boolean(searchParams.div);
  //   조회조건은 헤더에 지금 선택된 값(draft — Div·기준주차·Biz Type·OEM)을 그대로 들고 간다(사용자 지시 2026-12-07).
  const aiModelAdjFilters = useMemo(
    () => ({ divisionId: draft.div, yyyymmdd: draft.baseMonth }),
    [draft.div, draft.baseMonth]
  );

  // AI 결과 엑셀 업로드(3시트) 모달.
  const [openAiUpload, setOpenAiUpload] = useState(false);

  // Excel Form — 빈 3시트 양식(헤더만) 다운로드. BE 가 SCM_ADM_EXCEL_COLUMNS.HEADER_CONTENT 로 생성.
  const handleExcelForm = useCallback(async () => {
    try {
      const res = await apiClient.get<Blob>(
        `/${MENU_ID}/excel-template-multi`,
        {
          sheetNames: AI_UPLOAD_SHEETS.join(','),
          // DIVISION_ID 는 화면 조회조건 Div 로 채우므로 양식에서 뺀다(고객 파일 형식 기준).
          excludeColumns: 'DIVISION_ID',
          // 날짜 칸(RUN_DT·ADJ_UPDATE)은 yyyy-mm-dd 서식으로 내려준다.
          dateColumns: AI_UPLOAD_DATE_COLUMNS.join(','),
          fileName: 'DMF0084_AI_Result_Template.xlsx',
        },
        { responseType: 'blob' }
      );
      const blob = res.data as unknown as Blob;
      const url = globalThis.URL.createObjectURL(blob);
      const a = globalThis.document.createElement('a');
      a.href = url;
      a.download = 'DMF0084_AI_Result_Template.xlsx';
      globalThis.document.body.appendChild(a);
      a.click();
      a.remove();
      globalThis.URL.revokeObjectURL(url);
    } catch (e) {
      void useMessageStore.getState().setAlert({
        type: 'alert',
        content: e instanceof Error ? e.message : 'Excel Form download failed.',
      });
    }
  }, []);

  // Sync(새로고침) = PKG_DMF0084.P_DMF0084_SET_SYNC — 집계 배치 강제 실행 + 최근 업데이트 시각 반환.
  //   그다음 위젯 재조회. (S3 수신은 별개 상류 단계 — 이 버튼은 집계 갱신.)
  const syncMutation = useMutation({
    mutationKey: [tabId],
    mutationFn: async () => {
      const sesUserId = useSessionStore.getState().session.userId ?? '';
      const res = await apiClient.post<Record<string, unknown>>('/DMF0084/rma/SYNC/call-proc', {
        divisionId: searchParams.div,
        yyyymmdd: searchParams.baseMonth,
        sesUserId,
      });
      // 주의: 공통 인터셉터는 대문자 O_RESULT_CURSOR 만 검사하는데 이 proc 는 소문자 o_result_cursor 로 온다.
      //   키 대소문자와 무관하게 결과 커서 CODE 를 직접 확인해 실패를 알럿으로 올린다(PKG 수정과 2중 확인).
      //   403/500 은 인터셉터가 reject 없이 응답으로 넘기므로 BE code 도 함께 본다.
      if (Number(res.data.code)) throw new Error(res.data.message);
      const result = res.data.result ?? {};
      const cursorKey = Object.keys(result).find(k => k.toUpperCase() === 'O_RESULT_CURSOR');
      const row = cursorKey
        ? (result[cursorKey] as { CODE?: string; MSG?: string }[] | undefined)?.[0]
        : undefined;
      if (Number(row?.CODE)) throw new Error(row?.MSG, { cause: row });
      return res;
    },
    onSettled: () => void queryClient.invalidateQueries({ queryKey: [tabId] }),
    onError: (e: unknown) =>
      void useMessageStore.getState().setAlert({
        type: 'alert',
        content: e instanceof Error ? e.message : '새로고침 실패',
      }),
  });

  return (
    <div className={styles.root}>
      <DashboardHeader
        div={draft.div}
        baseYear={draft.baseYear}
        baseYearOptions={baseYearOptions}
        onBaseYearChange={handleBaseYearChange}
        baseMonth={draft.baseMonth}
        baseMonthOptions={weekOptions}
        bizType={draft.bizType}
        oem={draft.oem}
        onDivChange={value => setDraft(prev => ({ ...prev, div: value }))}
        onBaseMonthChange={value => setDraft(prev => ({ ...prev, baseMonth: value }))}
        onBizTypeChange={value => setDraft(prev => ({ ...prev, bizType: value }))}
        onOemChange={value => setDraft(prev => ({ ...prev, oem: value }))}
        onSearch={handleRefresh}
        onSync={hasButton('SYNC') && searchParams.div ? () => syncMutation.mutate() : undefined}
        onAiModelAdj={canAiModelAdj ? () => setOpenAiModelAdj(true) : undefined}
        lastUpdated={lastUpdated}
        onExcelForm={canExcelUpload ? () => void handleExcelForm() : undefined}
        onExcelUpload={canExcelUpload ? () => setOpenAiUpload(true) : undefined}
        editDisabled={!isCurrWeek}
      />

      {/* 기준주차(COMBO.BASE_WEEK)·Div 가 시드되기 전(공란)엔 위젯이 빈 값으로 proc 를 치지 않게 렌더를 보류한다.
          Div 권한이 없으면(옵션 없음) 계속 공란이라 조회하지 않는다. */}
      {Boolean(baseFilters.yyyymmdd && baseFilters.divisionId) && (
        <>
          <KpiSummary
            product={kpiProduct}
            productOptions={nickNameOptions}
            onProductChange={setKpiProduct}
            tabId={tabId}
            filters={kpiFilters}
          />

          <div className={styles.midRow}>
            <ProductStatusGrid tabId={tabId} filters={baseFilters} />
            <RiskHeatMap tabId={tabId} filters={baseFilters} />
          </div>

          <div className={styles.chartsRow}>
            <DemandForecastChart
              product={demandProduct}
              productOptions={nickNameOptions}
              onProductChange={setDemandProduct}
              tabId={tabId}
              filters={demandFilters}
            />
            <InventoryProjectionChart
              product={invProduct}
              productOptions={nickNameOptions}
              onProductChange={setInvProduct}
              tabId={tabId}
              filters={inventoryFilters}
            />
            <CoverMonthChart
              products={coverProducts}
              productOptions={nickNameOptions}
              onProductsChange={setCoverProducts}
              tabId={tabId}
              filters={coverFilters}
            />
          </div>

          <div className={styles.bottomRow}>
            <ExcessStatus tabId={tabId} filters={baseFilters} />
            <MapeChart
              product={mapeProduct}
              productOptions={nickNameOptions}
              onProductChange={setMapeProduct}
              tabId={tabId}
              filters={mapeFilters}
            />
            <ForecastInfo tabId={tabId} filters={forecastFilters} />
          </div>
        </>
      )}

      <AiModelAdjModal
        open={openAiModelAdj}
        modalClose={() => setOpenAiModelAdj(false)}
        filters={aiModelAdjFilters}
        weekLabel={weekOptions.find(o => o.value === draft.baseMonth)?.label ?? draft.baseMonth}
        initialBizType={draft.bizType || 'ALL'}
        initialOem={draft.oem || 'ALL'}
      />

      {/* AI 결과 엑셀 업로드(3시트: aiModelResult·aiModelAccuracy·aiModelInfo) — 2단계 + 전량 게이트.
          저장 성공 시 SYNC(P_DMF0084_SET_SYNC → 집계 배치 PR_DM_ANL_DMD_AS_FCST)를 이어 실행한다 —
          대부분 위젯이 집계(DM_ANL_DMD_AS_FCST_*)를 읽어 업로드만으로는 반영되지 않는다(사용자 결정 2026-12-07).
          SYNC 권한이 없으면 call-proc 가 권한 오류로 실패하므로 재조회만 한다. syncMutation 은 끝나면 재조회한다. */}
      <AiResultUploadModal
        open={openAiUpload}
        modalClose={() => setOpenAiUpload(false)}
        menuId={MENU_ID}
        mnuBtnCd={AI_UPLOAD_BTN}
        sheetNames={[...AI_UPLOAD_SHEETS]}
        divisionId={searchParams.div}
        onUploaded={() =>
          hasButton('SYNC')
            ? syncMutation.mutate()
            : void queryClient.invalidateQueries({ queryKey: [tabId] })
        }
      />
    </div>
  );
};
