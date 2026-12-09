import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import { FcstUploadModal } from 'features/demand/src/components';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { apiClient } from '@foundation/apis';
import type { PageProps } from '@foundation/models';
import { useMutation, useQueryClient } from '@foundation/query-client';
import { GridAction } from '@foundation/utils';
import { useTabBtnPermissions, useTabComboQueries } from '@shared/hooks';
import { useMessageStore, useSessionStore } from '@shared/stores';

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
import { COMBO, FIXED_DIVISION, MENU_ID } from './demand-as-dashboard.constants';
import { buildBaseFilters } from './demand-as-dashboard.filters';
import type { ProductKey } from './demand-as-dashboard.types';
import styles from './DemandAsDashboard.module.scss';
import { useDemandAsDashboardStore } from './useDemandAsDashboardStore';

dayjs.extend(isoWeek);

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

  // 기준년도 = CALENDAR_YYYY, 기준주차 = DM_AS_FCST_BASE_WEEK(@year=기준년도).
  //   주차 콤보는 기준년도가 바뀌면 그 연도로 재조회된다(queryKey 에 year 포함).
  //   CODE=주차 월요일(YYYYMMDD), NAME='YYYY-MM-DD (W##)'. 라벨은 '기준주차'.
  const [yearRows, weekRows] = useTabComboQueries({
    filters: [
      { comboId: COMBO.BASE_YEAR },
      { comboId: COMBO.BASE_WEEK, year: draft.baseYear },
    ],
    enabled: Boolean(draft.baseYear),
  });
  const baseYearOptions = useMemo(
    () => (yearRows ?? []).map(r => ({ label: str(r.NAME) || str(r.CODE), value: str(r.CODE) })),
    [yearRows]
  );
  const weekOptions = useMemo(
    () => (weekRows ?? []).map(r => ({ label: str(r.NAME) || str(r.CODE), value: str(r.CODE) })),
    [weekRows]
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
  const [demandProduct, setDemandProduct] = useState<ProductKey>('P30B');
  const [invProduct, setInvProduct] = useState<ProductKey>('N2.2A');

  const demandFilters = useMemo(
    () => ({ ...baseFilters, nickName: demandProduct }),
    [baseFilters, demandProduct]
  );

  const inventoryFilters = useMemo(
    () => ({ ...baseFilters, nickName: invProduct }),
    [baseFilters, invProduct]
  );

  // cover/mape 는 제품 드롭다운이 없다 — nickName 빈값(전체 모델코드).
  const allProductFilters = useMemo(() => ({ ...baseFilters, nickName: '' }), [baseFilters]);

  // 새로고침 — 헤더 draft 선택을 applied 에 한 번에 반영하고, 이 탭의 모든 위젯 쿼리를 무효화해
  //   재조회한다(queryKey 선두가 tabId). 선택이 그대로여도(무변경 새로고침) invalidate 로 갱신된다.
  //   (제품은 선택 즉시 적용되므로 여기서 다시 반영하지 않는다.)
  const queryClient = useQueryClient();
  const handleRefresh = useCallback(() => {
    setSearchParams({ baseMonth: draft.baseMonth, bizType: draft.bizType, oem: draft.oem });
    void queryClient.invalidateQueries({ queryKey: [tabId] });
  }, [queryClient, tabId, draft, setSearchParams]);

  // 버튼 권한(동적) — Sync(수신)=SYNC, Excel 업로드/폼=UPLOAD 로 게이트한다.
  const { hasButton } = useTabBtnPermissions({ menuId: MENU_ID });

  // TEMP(테스트용): RMA 엑셀 업로드 + 업로드 후 송신(dryRun) 트리거. 로컬 테스트 전용.
  const [openRmaUpload, setOpenRmaUpload] = useState(false);
  const RMA_HEADERS = [
    'PRODUCT_KEY', 'OEM_CD', 'PRODUCT_CD', 'MDM_CODE', 'UNIT_ID',
    'PRODUCTION_DT', 'REPAIR_DT', 'TARGET_YM', 'CLAIM_TYPE_CD',
    'DEFECT_LOC_CD', 'VOC_TXT', 'QTY', 'QTY_UNIT_CD',
  ];
  const handleRmaExcelForm = useCallback(async () => {
    await GridAction.flatExcelDownload(
      [],
      RMA_HEADERS.map(h => ({ header: h, key: h })),
      'DMF0084_RMA_Template'
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // 송신(dryRun) — 공통 전역 로딩(useMutation mutationKey=[tabId])으로 감싼다. 결과 토스트는 미표시.
  const rmaSendMutation = useMutation({
    mutationKey: [tabId],
    mutationFn: () => {
      // 업로드 SP 가 ledger 를 DIVISION_ID='81' + YYYYMMDD=TRUNC(SYSDATE,'IW')(이번 주 월요일)로 적재 → 동일 키 전송.
      const yyyymmdd = dayjs().startOf('isoWeek').format('YYYYMMDD');
      return apiClient.post('/dm/s3if/send/run', { divisionId: '81', yyyymmdd, dryRun: true });
    },
    onError: (e: unknown) =>
      void useMessageStore.getState().setAlert({
        type: 'alert',
        content: e instanceof Error ? e.message : 'RMA send failed.',
      }),
  });

  // TEMP(테스트용): 수신 결과 CSV 3종 직접 업로드 → 3테이블 적재 → 위젯 재조회.
  const receiveFileRef = useRef<HTMLInputElement>(null);
  const receiveUploadMutation = useMutation({
    mutationKey: [tabId],
    mutationFn: (files: FileList) => {
      const fd = new FormData();
      Array.from(files).forEach(f => fd.append('files', f));
      return apiClient.post('/dm/s3if/receive/upload', fd);
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: [tabId] }),
    onError: (e: unknown) =>
      void useMessageStore.getState().setAlert({
        type: 'alert',
        content: e instanceof Error ? e.message : '수신 업로드 실패',
      }),
  });

  // Sync(새로고침) = PKG_DMF0084.P_DMF0084_SET_SYNC — 집계 배치 강제 실행 + 최근 업데이트 시각 반환.
  //   그다음 위젯 재조회. (S3 수신은 별개 상류 단계 — 이 버튼은 집계 갱신.)
  const syncMutation = useMutation({
    mutationKey: [tabId],
    mutationFn: () => {
      const sesUserId = useSessionStore.getState().session.userId ?? '';
      return apiClient.post('/DMF0084/rma/SYNC/call-proc', {
        divisionId: FIXED_DIVISION,
        yyyymmdd: searchParams.baseMonth,
        sesUserId,
      });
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
        div={FIXED_DIVISION}
        baseYear={draft.baseYear}
        baseYearOptions={baseYearOptions}
        onBaseYearChange={handleBaseYearChange}
        baseMonth={draft.baseMonth}
        baseMonthOptions={weekOptions}
        bizType={draft.bizType}
        oem={draft.oem}
        onDivChange={() => {
          /* Div 는 FIXED_DIVISION 고정(disabled) — 변경 없음 */
        }}
        onBaseMonthChange={value => setDraft(prev => ({ ...prev, baseMonth: value }))}
        onBizTypeChange={value => setDraft(prev => ({ ...prev, bizType: value }))}
        onOemChange={value => setDraft(prev => ({ ...prev, oem: value }))}
        onSearch={handleRefresh}
        onSync={hasButton('SYNC') ? () => syncMutation.mutate() : undefined}
        onRmaExcelForm={hasButton('UPLOAD') ? () => void handleRmaExcelForm() : undefined}
        onRmaUpload={hasButton('UPLOAD') ? () => setOpenRmaUpload(true) : undefined}
        onRmaReceiveUpload={hasButton('UPLOAD') ? () => receiveFileRef.current?.click() : undefined}
      />

      {/* 기준주차(COMBO.BASE_WEEK)가 시드되기 전(공란)엔 위젯이 빈 날짜로 proc 를 치지 않게 렌더를 보류한다. */}
      {Boolean(baseFilters.yyyymmdd) && (
        <>
          <KpiSummary tabId={tabId} filters={baseFilters} />

          <div className={styles.midRow}>
            <ProductStatusGrid tabId={tabId} filters={baseFilters} />
            <RiskHeatMap tabId={tabId} filters={baseFilters} />
          </div>

          <div className={styles.chartsRow}>
            <DemandForecastChart
              product={demandProduct}
              onProductChange={setDemandProduct}
              tabId={tabId}
              filters={demandFilters}
            />
            <InventoryProjectionChart
              product={invProduct}
              onProductChange={setInvProduct}
              tabId={tabId}
              filters={inventoryFilters}
            />
            <CoverMonthChart tabId={tabId} filters={allProductFilters} />
          </div>

          <div className={styles.bottomRow}>
            <ExcessStatus tabId={tabId} filters={baseFilters} />
            <MapeChart tabId={tabId} filters={allProductFilters} />
            <ForecastInfo tabId={tabId} filters={forecastFilters} />
          </div>
        </>
      )}

      {/* TEMP(테스트용): RMA 엑셀 업로드 모달 — 업로드 성공 시 송신(dryRun) 트리거. */}
      <FcstUploadModal
        open={openRmaUpload}
        modalClose={() => setOpenRmaUpload(false)}
        menuId='DMF0084'
        sheetName='rma'
        disableScale
        attributeHeaders={RMA_HEADERS}
        confirmBeforeSave={false}
        onSave={async () => {
          const sesUserId = useSessionStore.getState().session.userId ?? '';
          try {
            const res = await apiClient.post<Record<string, unknown>>(
              '/DMF0084/rma/UPLOAD_SAVE/call-proc',
              { mode: 1, createdBy: sesUserId, programId: 'DMF0084', sheetName: 'rma' }
            );
            const code = Number((res.data as { code?: string })?.code ?? 0);
            const inner = (
              res.data?.result as { o_result_cursor?: { CODE?: string; MSG?: string }[] }
            )?.o_result_cursor?.[0];
            if (res.status >= 400 || code || (inner && inner.CODE !== '0')) {
              return { ok: false, message: inner?.MSG };
            }
            return { ok: true };
          } catch (e) {
            return { ok: false, message: e instanceof Error ? e.message : undefined };
          }
        }}
        onUploaded={() => rmaSendMutation.mutate()}
      />
      {/* TEMP(테스트용): 수신 결과 CSV 멀티 업로드 input(숨김) */}
      <input
        ref={receiveFileRef}
        type='file'
        accept='.csv'
        multiple
        style={{ display: 'none' }}
        onChange={e => {
          if (e.target.files?.length) receiveUploadMutation.mutate(e.target.files);
          e.target.value = '';
        }}
      />
    </div>
  );
};
