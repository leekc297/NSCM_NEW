import type { FlexGrid } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { MaterialByDivisionModal, MeasureSelectModal } from 'features/master/src/components';
import { useEffect, useMemo, useRef, useState } from 'react';

import { IcGridColumnSetup, IcMeasureSelect } from '@foundation/assets';
import type { HotkeyConfig, PageProps } from '@foundation/models';
import { useQueryClient } from '@foundation/query-client';
import {
  ColumnLayoutModal,
  MainTitle,
  saveTitleSet,
  SubTitle,
  toColumnLayoutSettings,
  type ColumnLayoutRow,
} from '@shared/components';
import { useTabProcQuery } from '@shared/hooks';
import { Checkbox } from '@shared/lges';
import { useMessageStore, useSessionStore } from '@shared/stores';

import {
  checkPeriodAgainstPlanHorizon,
  FALLBACK_MAX_PERIOD_DAYS,
  PLAN_HORIZON_MSG,
} from '../../components/planHorizon';

import { ProductionPlanWaterfallForm } from './components/ProductionPlanWaterfallForm';
import { ProductionPlanWaterfallGrid } from './components/ProductionPlanWaterfallGrid';
import {
  ADMIN_SHEET_NAME,
  GAP_VERSION_NO_LENGTH,
  LBL,
  MENU_ID,
  MSG,
  SHEETS,
} from './production-plan-waterfall.constants';
import type { MainRow } from './production-plan-waterfall.types';
import styles from './ProductionPlanWaterfall.module.scss';
import { useProductionPlanWaterfallStore } from './useProductionPlanWaterfallStore';

// AS-IS GSCM.SCP.Forms.UIL SCP0017_WaterfallProductionPlan — 읽기전용 Waterfall pivot 조회 화면.
//   설계: .atlas/gscm-design/SCP0017/design/00~03 (v1, DB 실측). 상세 매핑: __asis-mapping__.md.
//   버튼-API 배선: SCM_ADM_MNU_BTN_MPG_M(SCP0017)=main/SEARCH·title/SEARCH 2행 등록됨(ora.py, 05_register.sql).
//     PKG_SCP0017 미배포(all_objects 0건) → 조회 런타임은 convert-sp 배포 후. 메뉴 가시화 완료.
//   읽기전용: Insert/Delete/Save NO-OP(AS-IS 주석 본문), Edit=MSG00109 후 return. 자매 SCP0101(SEARCH-only)
//     선례 + DB 등록(SEARCH 만) 기준으로 편집 버튼 미노출(hotkeyConfig false) — 근거 __asis-mapping__.md.
export const ProductionPlanWaterfall = ({ tabId, title }: PageProps<MENU_ID>) => {
  const { t } = useTranslation();
  const setAlert = useMessageStore.getState().setAlert;
  const setToast = useMessageStore.getState().setToast;
  const session = useSessionStore(state => state.session);
  const queryClient = useQueryClient();

  const gridRef = useRef<FlexGrid>();
  const gridFilterRef = useRef<FlexGridFilter>();

  const sc = useProductionPlanWaterfallStore(s => s.searchParams);
  const filters = useProductionPlanWaterfallStore(s => s.filters);
  const setFilters = useProductionPlanWaterfallStore(s => s.setFilters);
  const setTitleFilters = useProductionPlanWaterfallStore(s => s.setTitleFilters);
  const setSearchParams = useProductionPlanWaterfallStore(s => s.setSearchParams);
  const clearFilters = useProductionPlanWaterfallStore(s => s.clearFilters);
  const openSearchArea = useProductionPlanWaterfallStore(s => s.openSearchArea);
  const setOpenSearchArea = useProductionPlanWaterfallStore(s => s.setOpenSearchArea);
  const initialized = useProductionPlanWaterfallStore(s => s.initialized);
  const fetchStaticColumns = useProductionPlanWaterfallStore(s => s.fetchStaticColumns);
  const metaColumns = useProductionPlanWaterfallStore(s => s.staticColumns[SHEETS.MAIN]);
  const staticMeasures = useProductionPlanWaterfallStore(s => s.staticMeasures);
  const visibleMeasures = useProductionPlanWaterfallStore(s => s.visibleMeasures);
  const columnSettings = useProductionPlanWaterfallStore(s => s.columnSettings);
  const fetchStaticMeasures = useProductionPlanWaterfallStore(s => s.fetchStaticMeasures);
  const applyVisibleMeasures = useProductionPlanWaterfallStore(s => s.applyVisibleMeasures);
  const applyColumnSettings = useProductionPlanWaterfallStore(s => s.applyColumnSettings);
  // 권한 Division 0건 게이트(design 01 L1, G6) — Form 이 콤보 실측으로 세팅. true 면 조회 미발사.
  const noDivisionAuth = useProductionPlanWaterfallStore(s => s.noDivisionAuth);
  // F6 저장조건 복원(진입 1회, basic-check #3) — searchParam 저장분을 searchParams 로 되살린다.
  const restoreSearchConditions = useProductionPlanWaterfallStore(s => s.restoreSearchConditions);

  const [openModel, setOpenModel] = useState(false);
  const [openNickNamePopup, setOpenNickNamePopup] = useState(false);
  const [openColumnSetting, setOpenColumnSetting] = useState(false);
  const [openMeasureSelect, setOpenMeasureSelect] = useState(false);

  // 컬럼/Measure 메타 fetch(mount 1회) + keep-alive 잔여 filters 무효화(자동조회 금지, nscm-patterns §5-7)
  //   + F6 저장조건 복원(진입 1회, basic-check #3 — 저장은 SubTitle searchParam, 복원은 여기서 배선).
  useEffect(() => {
    if (!initialized) {
      void fetchStaticColumns();
      void fetchStaticMeasures();
    }
    clearFilters();
    void restoreSearchConditions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabId]);

  // 날짜 동적컬럼 헤더 선조회 — Division 이 콤보 자동선택으로 채워지면(비동기) TITLE(캘린더) filters 만
  //   세팅해 화면 진입 직후 날짜 헤더가 뜨도록 한다. MAIN 데이터 조회는 Search 게이트 유지(자동조회 금지).
  //   권한 Division 0건이면 선조회하지 않는다(G6). setTitleFilters 는 TITLE filters 가 이미 있으면 no-op.
  //   deps 에 기간(from/to)은 넣지 않는다 — Search 전 Period 수동 변경마다 헤더가 재조회돼 깜빡이던 것을
  //   막는다(조회된 것처럼 보이는 오인 방지). 바뀐 기간은 Search 시 setFilters 가 헤더에 반영한다. bucket 은
  //   WeeklyISO 경계 전환에서만 그리드(헤더 포함)를 비우므로(setBucket), 그 경우 비운 뒤 새 bucket 으로 헤더를
  //   1회 다시 세팅하도록 sc.bucket 을 deps 에 유지한다(비ISO 전환은 filters 유지 → setTitleFilters no-op, 즉시 re-pivot).
  useEffect(() => {
    if (noDivisionAuth) return;
    if (!sc.divisionId) return;
    setTitleFilters();
  }, [noDivisionAuth, sc.divisionId, sc.bucket, setTitleFilters]);

  // 조회 데이터(메인 pivot). enabled = filters 세팅 후(명시 Search 게이트).
  const { data } = useTabProcQuery<MENU_ID, SHEETS.MAIN>({
    menuId: MENU_ID,
    sheetName: SHEETS.MAIN,
    tabId,
    filters: filters[SHEETS.MAIN],
    enabled: !!filters[SHEETS.MAIN],
  });
  const rows = useMemo<MainRow[]>(() => (data as { o_rc1?: MainRow[] })?.o_rc1 ?? [], [data]);

  // Measure 팝업(MeasureSelectModal) 결과로 measure 행 필터(design 03 §1.3, 1행=1 measure). 면제 규칙:
  //   모달 목록(staticMeasures)에 없는 SP 파생 measure(예 Gap 모드 GAP_ACC)는 항상 표시(demand-plan-waterfall 계보).
  const selectableMeasures = useMemo(
    () => new Set(staticMeasures.map(m => m.colNm)),
    [staticMeasures]
  );
  // UOM 클라 필터(AS-IS ApplyUOM cs:2247~2279) — clbUOM 선택값으로 로드된 데이터를 거른다(재조회 없음).
  //   AS-IS: _uom=="" 또는 콤마 포함이면 전체, 아니면 "UOM = '값'". single 콤보라 콤마는 없고, UOM 컬럼은 MODEL
  //   시트 등록행(label 'Unit', ora.py 실측) — 응답 행의 UOM 값과 일치 비교. UOM 컬럼이 없는 행은 거르지 않는다.
  const visibleData = useMemo<MainRow[]>(() => {
    const uom = String(sc.uom ?? '').trim();
    const byMeasure = (row: MainRow): boolean => {
      if (visibleMeasures == null) return true;
      const measure = String(row.MEASURE ?? '');
      if (!selectableMeasures.has(measure)) return true; // 파생 measure = 필터 면제
      return visibleMeasures.includes(measure);
    };
    const byUom = (row: MainRow): boolean => {
      if (!uom) return true; // 미선택 = 전체(AS-IS _uom=="")
      const raw = (row as Record<string, unknown>).UOM;
      if (raw == null) return true; // UOM 값 없는 응답 = 필터 면제
      return typeof raw === 'string' ? raw === uom : true; // UOM 은 'M'/'EA' 문자열 — 비문자열은 면제
    };
    if (visibleMeasures == null && !uom) return rows;
    return rows.filter(row => byMeasure(row) && byUom(row));
  }, [rows, visibleMeasures, selectableMeasures, sc.uom]);

  // Column Set 팝업 초기값 — 이전 OK 결과가 있으면 그것, 없으면 현재 메타(admin fetch)에서 파생.
  const columnLayoutSettings = useMemo(
    () => columnSettings ?? toColumnLayoutSettings(metaColumns),
    [columnSettings, metaColumns]
  );

  // {0} 필수 메시지 — TO-BE MSG00429("{0} value is required.")는 i18next 가 {0} 치환 안 함 → 라벨 직접 삽입.
  const requiredMsg = (label: string): string =>
    t(MSG.REQUIRED_FIELD, '_{0} is required.').replace('{0}', label);

  // 조회 사전조건 (design 02 §6 / 03 §4.3): 필수값(Division/OperationGroup/Version/Period) + Gap→version 2건(MSG01368) + 기간.
  const validateSearch = (): boolean => {
    if (!sc.divisionId) {
      void setAlert({ type: 'alert', content: requiredMsg(t(LBL.DIVISION, '_Div')) });
      return false;
    }
    if (!sc.operationGroupId) {
      void setAlert({ type: 'alert', content: requiredMsg(t(LBL.OPERATION_GROUP, '_Operation Group')) });
      return false;
    }
    if (sc.versionNos.length === 0) {
      // 라벨 'Ver.' = LBL01275(KO/EN/CN 'Ver.', DB 등록 2026-11-12). 과거 하드코딩은 다국어 미처리라 교체.
      void setAlert({ type: 'alert', content: requiredMsg(t('LBL01275', '_Ver.')) });
      return false;
    }
    if (!sc.fromYyyymmdd || !sc.toYyyymmdd) {
      void setAlert({ type: 'alert', content: requiredMsg(t(LBL.PERIOD, '_Period')) });
      return false;
    }
    const fromDigits = sc.fromYyyymmdd.replace(/-/g, '');
    const toDigits = sc.toYyyymmdd.replace(/-/g, '');
    if (fromDigits > toDigits) {
      // AS-IS MSG00108 → TO-BE MSG01135 "시작일자가 종료일자보다 늦을 수 없습니다." (AS-IS 정확문구, SCP0018 파리티).
      void setAlert({
        type: 'alert',
        content: t(MSG.PERIOD_RANGE, '_The start date can not be later than the end date.'),
      });
      return false;
    }
    // 최대 조회기간은 handleSearch 의 checkPeriodLimit(비동기, 계획 구간 조회)에서 판정한다.
    // Gap 체크 시 version 정확히 2건(version_no 길이 27) — design 02 §4e MSG01368.
    if (sc.chkGap) {
      const versionNo = sc.versionNos.join(',');
      if (versionNo.length !== GAP_VERSION_NO_LENGTH || sc.versionNos.length !== 2) {
        void setAlert({
          type: 'alert',
          content: t(MSG.GAP_NEED_TWO_VERSION, '_Choose two versions.'),
        });
        return false;
      }
    }
    return true;
  };

  // 최대 조회기간 = 선택 버전의 계획 구간 끝(HORIZON_END_DATE) — 2026-12-03 사용자 결정으로 AS-IS 371일
  //   고정 상한(DateUtil.Check_PeriodDate)을 대체했다. 초과 시 Production Plan Line 과 같게 MSG00402 안내 +
  //   종료일을 구간 끝으로 보정하고 이번 조회는 멈춘다. 계획 구간을 못 찾으면 기존 371일 상한(MSG01187)으로 폴백.
  //   Gap 모드(버전 2건)는 두 버전 중 더 긴 구간을 쓴다.
  const checkPeriodLimit = async (): Promise<boolean> => {
    const result = await checkPeriodAgainstPlanHorizon({
      divisionId: sc.divisionId,
      versionNos: sc.versionNos,
      fromYyyymmdd: sc.fromYyyymmdd,
      toYyyymmdd: sc.toYyyymmdd,
    });
    if (result.kind === 'overHorizon') {
      setSearchParams({ toYyyymmdd: result.horizon.horizonEnd });
      void setAlert({
        type: 'alert',
        content: t(PLAN_HORIZON_MSG, {
          defaultValue: '_You can search plans within the SCP section\n(~planning week + {0} weeks = {1})',
        })
          .replace('{0}', result.horizon.diffWeek)
          .replace('{1}', result.horizon.horizonEnd),
      });
      return false;
    }
    if (result.kind === 'overFallback') {
      void setAlert({
        type: 'alert',
        content: t(MSG.PERIOD_MAX, '_Maximum Period is From Date + {0}.').replace(
          '{0}',
          String(FALLBACK_MAX_PERIOD_DAYS)
        ),
      });
      return false;
    }
    return true;
  };

  const handleSearch = async () => {
    if (noDivisionAuth) return; // 권한 Division 0건 = 조회 미발사(design 01 L1, G6)
    if (!validateSearch()) return;
    if (!(await checkPeriodLimit())) return;
    setFilters({ userId: session.userId });
    void fetchStaticColumns();
  };

  // titleSet 저장 시트명 — SCM_MST_SHEET_COLUMNS/MEASURE 의 sheetNm(design 03 §1, 'MODEL').
  const titleSetSheet = ADMIN_SHEET_NAME[SHEETS.MAIN] ?? SHEETS.MAIN;

  // Column Set(btnColumn = AS-IS SCM0002_TitleSetForm 'C') — 공용 ColumnLayoutModal 정본(hook #132/#20).
  //   저장(titleSet 'C') → 그리드 비움 + 컬럼 메타 재fetch 로 재구성(demand-plan-waterfall 계보). PKG/titleSet SP
  //   미배포 상태에서는 서버 영구저장 런타임이 convert-sp 후속(모달·로컬 적용은 동작, 04 리포트 명시).
  const handleSaveColumnLayout = (settings: ColumnLayoutRow[]) => {
    clearFilters();
    queryClient.removeQueries({ queryKey: [tabId] });
    applyColumnSettings(settings);
    const visible = settings.filter(row => row.USER_FLAG === 'Y');
    void saveTitleSet({
      menuId: MENU_ID,
      sheetName: titleSetSheet,
      columnType: 'C',
      rows: visible.map((row, index) => ({
        name: row.COLUMN_NAME,
        sortOrderNo: index + 1,
        colWidth: row.COL_WIDTH,
        cellColor: row.CELL_COLOR,
        textColor: row.TEXT_COLOR,
      })),
    }).then(ok => {
      if (!ok) {
        void setAlert({ type: 'alert', content: t('MSG00618', '__An error occurred while saving.') });
        return;
      }
      void setToast({ type: 'success', message: t('MSG00606', '__Saved.') });
      void queryClient.invalidateQueries({ queryKey: [MENU_ID] });
      void fetchStaticColumns();
    });
  };

  // Measure(btnMeasure = AS-IS SCM0002_TitleSetForm 'M') — 공용 MeasureSelectModal 정본(hook #132).
  //   저장(titleSet 'M') → 그리드 비움 + measure 메타 재fetch. codes=null = 전체(면제 규칙은 visibleData).
  const handleApplyMeasures = (codes: string[] | null) => {
    clearFilters();
    queryClient.removeQueries({ queryKey: [tabId] });
    applyVisibleMeasures(codes);
    const selected = codes ?? staticMeasures.map(m => m.colNm);
    void saveTitleSet({
      menuId: MENU_ID,
      sheetName: titleSetSheet,
      columnType: 'M',
      rows: selected.map((name, index) => ({ name, sortOrderNo: index + 1 })),
    }).then(ok => {
      if (!ok) {
        void setAlert({ type: 'alert', content: t('MSG00618', '__An error occurred while saving.') });
        return;
      }
      void setToast({ type: 'success', message: t('MSG00606', '__Saved.') });
      void queryClient.invalidateQueries({ queryKey: [MENU_ID] });
      void fetchStaticMeasures();
    });
  };

  // 읽기전용 — Insert/Delete/Save NO-OP, Edit=MSG00109. 자매 SCP0101(SEARCH-only) + DB 등록(SEARCH만) 기준
  //   편집 버튼 미노출(false). AS-IS 는 버튼이 보였으나 NO-OP 였고, 사내 read-only 선례가 미노출이라 정합
  //   (근거 __asis-mapping__.md — self-check §3 예외 조항). search 는 무해하므로 항상 허용.
  const hotkeyConfig: HotkeyConfig = {
    // 조회는 무해하므로 허용하되, 권한 Division 0건이면 차단(design 01 L1, G6 — 자매 inventory-trend 선례).
    search: noDivisionAuth ? false : () => void handleSearch(),
    insert: false,
    delete: false,
    save: false,
    manual: false,
    upload: false,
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
        <ProductionPlanWaterfallForm
          onSearch={() => void handleSearch()}
          onModelSearch={() => setOpenModel(true)}
          onNickNameSearch={() => setOpenNickNamePopup(true)}
        />
      )}
      <SubTitle
        menuId={MENU_ID}
        grid={gridRef}
        gridFilter={gridFilterRef}
        dataCount={visibleData.length}
        excelFileName='ProductionPlanWaterfall'
        useHotkey={true}
        hotkeyConfig={hotkeyConfig}
        searchParam={sc}
        // #120 아이콘 순서 = (환율 없음) → Column Set → Measure. btnColumn/btnMeasure = SCM0002_TitleSetForm(design 03 §7 Hook #20).
        customButtons={[
          {
            label: t('LBL00605', '_Column Set'),
            title: t('LBL00605', '_Column Set'),
            action: () => setOpenColumnSetting(true),
            iconComponent: <IcGridColumnSetup />,
            buttonLabel: '',
          },
          {
            label: t(LBL.MEASURE, '_Measure'),
            title: t(LBL.MEASURE, '_Measure'),
            action: () => setOpenMeasureSelect(true),
            iconComponent: <IcMeasureSelect />,
            buttonLabel: '',
          },
        ]}
        // Sum 체크박스만 그리드 건수 오른쪽(afterCount)에 유지. All·Gap 은 조회영역으로 이동(사용자 지시 2026-11-27).
        afterCount={
          <Checkbox
            labelText={t(LBL.SUM, '_Sum')}
            checked={sc.chkSum}
            onChange={checked => setSearchParams({ chkSum: checked })}
          />
        }
      />

      <div className={styles.gridWrapper}>
        <ProductionPlanWaterfallGrid
          columnWidthAutoSave={{
            menuId: MENU_ID,
            sheetName: titleSetSheet,
            columnType: 'C',
            divisionId: sc.divisionId,
          }}
          gridRef={gridRef}
          gridFilterRef={gridFilterRef}
          data={visibleData}
          tabId={tabId}
        />
      </div>

      {/* Material 검색 — 공용 표준 MaterialByDivisionModal(COM0013, btnItemId → txtItemId "Material", design 02 §4.6).
          master 계약 positional: (itemId, itemName, itemClassName, nickName). 이 화면은 Material Code 만 쓴다. */}
      <MaterialByDivisionModal
        open={openModel}
        modalClose={() => setOpenModel(false)}
        setSelectedValue={itemId => setSearchParams({ modelId: String(itemId ?? '') })}
        // AS-IS 는 division + sScmSite(plant site) 전달이나 공용 MaterialByDivisionModal 은 plant site 필터 미지원
        //   (preSearchParams = divisionId/scpModuleType/itemId). plant site 사전필터는 잔여(04 리포트) — 공용 모달 수정 금지(Hard Boundary).
        preSearchParams={{ divisionId: sc.divisionId, scpModuleType: MENU_ID, itemId: sc.modelId }}
      />

      {/* Nick Name 검색 — Material 과 동일 MaterialByDivisionModal(별도 인스턴스). 선택 결과의 NICK_NAME(콜백 4번째 인자)을 nickName 에 저장.
          자매 GlobalPsi 패턴. 어느 필드에서 열었는지 결과 저장이 명확하도록 openModel 과 상태를 분리. */}
      <MaterialByDivisionModal
        open={openNickNamePopup}
        modalClose={() => setOpenNickNamePopup(false)}
        setSelectedValue={(_items, _itemName, _itemClassName, nickName) => setSearchParams({ nickName: nickName ?? '' })}
        preSearchParams={{ divisionId: sc.divisionId, scpModuleType: MENU_ID, itemId: sc.modelId }}
      />

      {/* Column Set (AS-IS btnColumn = SCM0002_TitleSetForm 'C') — 공용 정본 ColumnLayoutModal(hook #132).
          fallbackColumns/initialSettings = 현재 화면 컬럼(개인화 반영본) — 미전달 시 재진입에 선택 원복. */}
      <ColumnLayoutModal
        open={openColumnSetting}
        modalClose={() => setOpenColumnSetting(false)}
        menuId={MENU_ID}
        sheetName={titleSetSheet}
        columnType='C'
        divisionId={sc.divisionId}
        fallbackColumns={metaColumns.map(column => ({
          key: column.colNm,
          header: column.colLblNm,
          width: column.colWth,
        }))}
        initialSettings={columnLayoutSettings}
        title={t(LBL.COLUMN, '_Column')}
        leftTitle={t(LBL.INVISIBLE, '_Invisible')}
        rightTitle={t(LBL.VISIBLE, '_Visible')}
        onSave={handleSaveColumnLayout}
      />

      {/* Measure (AS-IS btnMeasure = SCM0002_TitleSetForm 'M') — master 공용 정본 MeasureSelectModal.
          visibleMeasures = 이전 OK 결과(null=display 기본). OK = titleSet 'M' 저장 + 그리드 비움. */}
      <MeasureSelectModal
        open={openMeasureSelect}
        modalClose={() => setOpenMeasureSelect(false)}
        measures={staticMeasures}
        visibleMeasures={visibleMeasures}
        onApply={handleApplyMeasures}
      />
    </>
  );
};
