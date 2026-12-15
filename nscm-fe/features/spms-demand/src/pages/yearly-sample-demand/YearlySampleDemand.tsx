import type { FlexGrid as FlexGridType } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { apiClient } from '@foundation/apis';
import { IcGridColumnSetup } from '@foundation/assets';
import type { HotkeyConfig, PageProps } from '@foundation/models';
import { ColumnLayoutModal, MainTitle, saveTitleSet, SubTitle } from '@shared/components';
import { useTabBtnPermissions, useTabComboQueries, useTabProcQuery } from '@shared/hooks';
import { useMessageStore } from '@shared/stores';

import { downloadGanttExcel, GanttGrid } from '../../components/gantt-chart';
import { ymdToDash } from '../../lib/date';

import { YearlySampleDemandForm } from './components/YearlySampleDemandForm';
import { useYearlySampleDemandStore } from './useYearlySampleDemandStore';
import { toGanttRows } from './utils/yearly-sample-demand.gantt';
import { validateSearch } from './utils/yearly-sample-demand.validate';
import type { GanttLabel } from './yearly-sample-demand.constants';
import {
  COMBO,
  DEFAULT_CHART_COLOR,
  EXCEL_FILE_NAME,
  MENU_ID,
  SHEETS,
  TEXT,
  ONE_YEAR_PERIOD_FILTERS,
  MENU_ID1010,
  LBL,
} from './yearly-sample-demand.constants';

// SDM4010 Yearly Sample Demand (샘플 수요 > 샘플 수요 현황 > 연간 수요 — ROUTE_PATH 'spms-demand/yearly-sample-demand').
//   ⭐ 골격 = SDM1020 (MainTitle + SearchArea + SubTitle + 결과) 승계, 결과 영역 = 공용 GanttGrid (DataGrid 위 막대).
//   조회 전용 — 저장/추가/삭제 없음 (설계서 연간수요 R68 삭제 <해당없음>. 개요 R26~R33 의 추가/삭제/저장/신규/취소는
//   다른 화면 서식이 남은 것 — 목업 버튼은 Search(F5) / Excel Download 뿐).
//   조회 SP 1본 = PKG_SDM4010.P_SDM4010_GET_SAMPLE_DEMAND_GANTT (프로젝트 × 빌드 1행 → FE 가 프로젝트 행으로 묶는다).
//   좌측 고정열 = admin SHEET_COLUMNS 메타 (store.fetchStaticColumns — mount + Division 변경 시. SDM1020 동형).
//   Bucket(축 단위)은 SP 파라미터로도 보내지만 축은 FE 가 그린다 — 조회된 filter 의 bucket 을 쓴다 (Search 전 변경은 미반영).
//   Excel = SubTitle 기본 경로(GridAction.excelDownload — 고정열 + 연/월 2단 헤더 + 시작 칸 라벨. 배경색은 전 화면 공통 미출력).
export const YearlySampleDemand = ({ tabId, title }: PageProps<MENU_ID>) => {
  const { t } = useTranslation();
  const gridRef = useRef<FlexGridType>(undefined);
  const gridFilterRef = useRef<FlexGridFilter>(undefined);

  const setAlert = useMessageStore.getState().setAlert;
  const setToast = useMessageStore.getState().setToast;
  const sc = useYearlySampleDemandStore(s => s.searchCondition);
  const setSearchCondition = useYearlySampleDemandStore(s => s.setSearchCondition);
  const filters = useYearlySampleDemandStore(s => s.filters);
  const setFilter = useYearlySampleDemandStore(s => s.setFilter);
  const clearFilters = useYearlySampleDemandStore(s => s.clearFilters);
  const openSearchArea = useYearlySampleDemandStore(s => s.openSearchArea);
  const setOpenSearchArea = useYearlySampleDemandStore(s => s.setOpenSearchArea);
  const restoreSearchCondition = useYearlySampleDemandStore(s => s.restoreSearchCondition);
  const staticColumns = useYearlySampleDemandStore(s => s.staticColumns);
  const fetchStaticColumns = useYearlySampleDemandStore(s => s.fetchStaticColumns);
  const columnSettingOpen = useYearlySampleDemandStore(s => s.columnSettingOpen);
  const setColumnSettingOpen = useYearlySampleDemandStore(s => s.setColumnSettingOpen);

  const { hasButton } = useTabBtnPermissions({ menuId: MENU_ID });

  // ===== 조회 — filters 는 store 보관 참조만 (인라인 객체 금지 — 참조 비교 함정) =====
  const appliedFilter = filters[SHEETS.GANTT];
  // mount 시 persist filters 무효화 + 컬럼 메타 fetch + 저장된 조회조건 복원
  const [range, setRange] = useState({
    start: new Date(),
    end: new Date(),
  });
  const { data: periodData } = useTabProcQuery<MENU_ID1010, SHEETS.PERIOD>({
    menuId: MENU_ID1010,
    sheetName: SHEETS.PERIOD,
    tabId,
    filters: ONE_YEAR_PERIOD_FILTERS,
    enabled: true,
  });

  useEffect(() => {
    const row = periodData?.data?.[0];
    if (!row || sc.planDateFr || sc.planDateTo) return;
    setSearchCondition({ planDateFr: String(row.YMD_FR), planDateTo: String(row.YMD_TO) });
    const startDate = ymdToDash(String(row.YMD_FR)).split('-');
    const endDate = ymdToDash(String(row.YMD_TO)).split('-');
    setRange({
      start: new Date(Number(startDate[0]), Number(startDate[1]) - 1, Number(startDate[2])),
      end: new Date(Number(endDate[0]), Number(endDate[1]) - 1, Number(endDate[2])),
    });
  }, [periodData, sc.planDateFr, sc.planDateTo, range]);

  const { data } = useTabProcQuery<MENU_ID, SHEETS.GANTT>({
    menuId: MENU_ID,
    sheetName: SHEETS.GANTT,
    tabId,
    filters: appliedFilter,
    enabled: !!appliedFilter,
  });

  useEffect(() => {
    clearFilters();
    void fetchStaticColumns([SHEETS.GANTT]);
    void restoreSearchCondition();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabId]);

  const rows = useMemo(() => toGanttRows(data?.data ?? [], TEXT.TBD), [data]);

  // F5 Search — 검증(Division / 등록 완료일) → 조회 (setFilter 단독 경로)
  const handleSearch = () => {
    const v = validateSearch(sc);
    if (!v.ok) {
      void setAlert({ type: 'alert', content: t(v.msgId ?? '', '_조회 조건을 확인하세요.') });
      return;
    }
    const startDate = ymdToDash(String(sc.planDateFr)).split('-');
    const endDate = ymdToDash(String(sc.planDateTo)).split('-');
    setRange({
      start: new Date(Number(startDate[0]), Number(startDate[1]) - 1, Number(startDate[2])),
      end: new Date(Number(endDate[0]), Number(endDate[1]) - 1, Number(endDate[2])),
    });
    setFilter();
  };

  // ⭐ Division 변경 = Gantt 비움 (filters 제거 → 쿼리키 이탈) + 컬럼 메타 재조회 (Division 종속). 자동 재조회 금지 — 재조회는 Search 버튼만
  const handleDivisionChange = useCallback(() => {
    clearFilters();
    void fetchStaticColumns([SHEETS.GANTT]);
  }, [clearFilters, fetchStaticColumns]);

  // ⭐ 사업부 기본값 보정 (MyDivision 첫 값. 유효값은 덮어쓰지 않는다 — SDM1010/1020 페이지 레벨 관례)
  const [divisions] = useTabComboQueries({ filters: [COMBO.DIVISION] });
  const [buckets] = useTabComboQueries({ filters: [COMBO.BUCKET] });

  useEffect(() => {
    const codes = (divisions ?? []).map(item => String(item.CODE));
    if (codes.length === 0 || codes.includes(sc.divisionId)) return;
    setSearchCondition({ divisionId: codes[0], endCustomers: 'ALL', cutoffWeeks: 'ALL' });
    handleDivisionChange();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [divisions, sc.divisionId]);

  const [bucket, setBucketChange] = useState<string>(appliedFilter?.bucket ?? sc.bucket);
  const [ganttLabel, setGanttLabel] = useState<GanttLabel[] | undefined>([]);

  const fetchLabelData = async () => {
    const res = await apiClient.callProc(MENU_ID, SHEETS.LABEL, 'SEARCH', {
      bucket: sc.bucket,
      planDateFr: sc.planDateFr,
      planDateTo: sc.planDateTo,
    });
    setGanttLabel(res.result?.data);
  };

  useEffect(() => {
    setGanttLabel([]);
    setBucketChange(sc.bucket);
    void fetchLabelData();
  }, [buckets, sc.bucket, sc.planDateFr, sc.planDateTo]);
  // 공통 버튼 — Search / Excel 만 (조회 전용 화면. Sort/Filter/Condition/Reset Condition 미사용 — 2026-09-28 결정).
  //   Excel = components/gantt-chart/ganttExcel (막대 배경색·칸 병합·줄바꿈 — 공용 GridAction 경로는 글자만 겹쳐 나온다)
  const hotkeyConfig: HotkeyConfig = {
    search: hasButton('SEARCH') ? () => void handleSearch() : false,
    insert: false,
    delete: false,
    save: false,
    manual: false,
    upload: false,
    excel: () =>
      void downloadGanttExcel({
        staticColumns: staticColumns[SHEETS.GANTT],
        rows,
        bucket,
        ganttLabel,
        defaultColor: DEFAULT_CHART_COLOR,
        fileName: EXCEL_FILE_NAME,
      }),
  };
  // ⭐ 페이지 최상위 = fragment (래퍼 div 금지 — hook #132)
  // rows.sort(function (a, b) {
  //   return a.id > b.id ? -1 : a.id > b.id ? 1 : 0;
  // });
  const customButtons = [
    {
      label: t(LBL.COLUMN_SETTING, 'Column Setting'),
      title: t(LBL.COLUMN_SETTING, 'Column Setting'),
      action: () => setColumnSettingOpen(true),
      iconComponent: <IcGridColumnSetup />,
      buttonLabel: '',
    },
  ];
  return (
    <>
      <MainTitle
        title={title}
        menuId={MENU_ID}
        openSearchArea={openSearchArea}
        toggleOpenSearchArea={setOpenSearchArea}
      />
      {openSearchArea && (
        <YearlySampleDemandForm
          onSearch={() => void handleSearch()}
          onDivisionChange={handleDivisionChange}
        />
      )}
      <SubTitle
        menuId={MENU_ID}
        grid={gridRef}
        gridFilter={gridFilterRef}
        dataCount={rows.length}
        excelFileName={EXCEL_FILE_NAME}
        useHotkey={true}
        hotkeyConfig={hotkeyConfig}
        searchParam={sc}
        customButtons={customButtons}
      />
      <ColumnLayoutModal
        open={columnSettingOpen}
        modalClose={() => setColumnSettingOpen(false)}
        menuId={MENU_ID}
        sheetName={SHEETS.GANTT}
        columnType='C'
        divisionId={sc.divisionId}
        fallbackColumns={(staticColumns[SHEETS.GANTT] ?? []).map(column => ({
          key: column.colNm,
          header: column.colLblNm ?? column.colNm,
          width: column.colWth ?? 100,
          display: column.display,
          personalizable: column.personalizable,
        }))}
        title={t(LBL.COLUMN_SETTING, 'Column Setting')}
        leftTitle={t(LBL.INVISIBLE, 'Invisible')}
        rightTitle={t(LBL.VISIBLE, 'Visible')}
        onSave={settings => {
          const visible = settings.filter(setting => setting.USER_FLAG === 'Y');
          void saveTitleSet({
            menuId: MENU_ID,
            sheetName: SHEETS.GANTT,
            columnType: 'C',
            rows: visible.map((setting, index) => ({
              name: setting.COLUMN_NAME,
              sortOrderNo: index + 1,
              colWidth: setting.COL_WIDTH,
              cellColor: setting.CELL_COLOR,
              textColor: setting.TEXT_COLOR,
            })),
          }).then(ok => {
            if (!ok) {
              void setAlert({
                type: 'alert',
                content: t('MSG00618', '_An error occurred while saving.'),
              });
              return;
            }
            void fetchStaticColumns([SHEETS.GANTT]);
            setToast({
              type: 'success',
              message: t('MSG_LAYOUT_SAVED', '_레이아웃이 저장되었습니다.'),
            });
          });
        }}
      />

      <GanttGrid
        gridRef={gridRef}
        gridFilterRef={gridFilterRef}
        staticColumns={staticColumns[SHEETS.GANTT]}
        rows={rows}
        bucket={bucket}
        ganttLabel={ganttLabel}
        defaultColor={DEFAULT_CHART_COLOR}
      />
    </>
  );
};
