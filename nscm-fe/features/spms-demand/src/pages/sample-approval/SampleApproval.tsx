import type { FlexGrid as FlexGridType } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import type { HotkeyConfig, PageProps } from '@foundation/models';
import { MainTitle, SubTitle } from '@shared/components';
import { useTabBtnPermissions, useTabComboQueries, useTabProcQuery } from '@shared/hooks';
import { useMessageStore, useSessionStore } from '@shared/stores';

import { toText } from '../../lib/call-proc';
import { ymdToDash } from '../../lib/date';
import { issueNewTabSeq, usePendingBuildStore } from '../../lib/pendingBuild';

import { SampleApprovalForm } from './components/SampleApprovalForm';
import { SampleApprovalGrid } from './components/SampleApprovalGrid';
import {
  COMBO,
  EXCEL_FILE_NAME,
  MENU_ID,
  SHEETS,
  ONE_YEAR_PERIOD_FILTERS,
  MENU_ID1010,
  STATUS_LINK_MENU,
  BUILD_KEY_BINDINGS,
} from './sample-approval.constants';
import type { ApprovalRow } from './sample-approval.types';
import { useSampleApprovalStore } from './useSampleApprovalStore';
import { validateSearch } from './utils/sample-approval.validate';

// SDM4030 Yearly Sample Demand (샘플 수요 > 샘플 수요 현황 > 연간 수요 — ROUTE_PATH 'spms-demand/yearly-sample-demand').
//   ⭐ 골격 = SDM1020 (MainTitle + SearchArea + SubTitle + 결과) 승계, 결과 영역 = 공용 GanttGrid (DataGrid 위 막대).
//   조회 전용 — 저장/추가/삭제 없음 (설계서 연간수요 R68 삭제 <해당없음>. 개요 R26~R33 의 추가/삭제/저장/신규/취소는
//   다른 화면 서식이 남은 것 — 목업 버튼은 Search(F5) / Excel Download 뿐).
//   조회 SP 1본 = PKG_SDM4030.P_SDM4030_GET_SAMPLE_DEMAND_GANTT (프로젝트 × 빌드 1행 → FE 가 프로젝트 행으로 묶는다).
//   좌측 고정열 = admin SHEET_COLUMNS 메타 (store.fetchStaticColumns — mount + Division 변경 시. SDM1020 동형).
//   Bucket(축 단위)은 SP 파라미터로도 보내지만 축은 FE 가 그린다 — 조회된 filter 의 bucket 을 쓴다 (Search 전 변경은 미반영).
//   Excel = SubTitle 기본 경로(GridAction.excelDownload — 고정열 + 연/월 2단 헤더 + 시작 칸 라벨. 배경색은 전 화면 공통 미출력).
export const SampleApproval = ({ tabId, title }: PageProps<MENU_ID>) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const gridRef = useRef<FlexGridType>(undefined);
  const gridFilterRef = useRef<FlexGridFilter>(undefined);

  const setAlert = useMessageStore.getState().setAlert;

  const sc = useSampleApprovalStore(s => s.searchCondition);
  const setSearchCondition = useSampleApprovalStore(s => s.setSearchCondition);
  const filters = useSampleApprovalStore(s => s.filters);
  const setFilter = useSampleApprovalStore(s => s.setFilter);
  const clearFilters = useSampleApprovalStore(s => s.clearFilters);
  const openSearchArea = useSampleApprovalStore(s => s.openSearchArea);
  const setOpenSearchArea = useSampleApprovalStore(s => s.setOpenSearchArea);
  const restoreSearchCondition = useSampleApprovalStore(s => s.restoreSearchCondition);
  const staticColumns = useSampleApprovalStore(s => s.staticColumns);
  const fetchStaticColumns = useSampleApprovalStore(s => s.fetchStaticColumns);
  const findMenuPath = useSessionStore(state => state.findMenuPath);
  const setPendingBuild = usePendingBuildStore(state => state.setPendingBuild);
  const { hasButton } = useTabBtnPermissions({ menuId: MENU_ID });

  // ===== 조회 — filters 는 store 보관 참조만 (인라인 객체 금지 — 참조 비교 함정) =====
  const appliedFilter = filters[SHEETS.APPROVAL];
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
    if (!row || sc.reqDateFr || sc.reqDateTo) return;
    setSearchCondition({ reqDateFr: String(row.YMD_FR), reqDateTo: String(row.YMD_TO) });
    const startDate = ymdToDash(String(row.YMD_FR)).split('-');
    const endDate = ymdToDash(String(row.YMD_TO)).split('-');
    setRange({
      start: new Date(Number(startDate[0]), Number(startDate[1]) - 1, Number(startDate[2])),
      end: new Date(Number(endDate[0]), Number(endDate[1]) - 1, Number(endDate[2])),
    });
  }, [periodData, sc.reqDateFr, sc.reqDateTo, range]);

  const { data } = useTabProcQuery<MENU_ID, SHEETS.APPROVAL>({
    menuId: MENU_ID,
    sheetName: SHEETS.APPROVAL,
    tabId,
    filters: appliedFilter,
    enabled: !!appliedFilter,
  });

  useEffect(() => {
    clearFilters();
    void fetchStaticColumns([SHEETS.APPROVAL]);
    void restoreSearchCondition();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabId]);

  const rows = useMemo<ApprovalRow[]>(() => data?.data ?? [], [data]);

  // F5 Search — 검증(Division / 등록 완료일) → 조회 (setFilter 단독 경로)
  const handleSearch = () => {
    const v = validateSearch(sc);
    if (!v.ok) {
      void setAlert({ type: 'alert', content: t(v.msgId ?? '', '_조회 조건을 확인하세요.') });
      return;
    }
    const startDate = ymdToDash(String(sc.reqDateFr)).split('-');
    const endDate = ymdToDash(String(sc.reqDateTo)).split('-');
    setRange({
      start: new Date(Number(startDate[0]), Number(startDate[1]) - 1, Number(startDate[2])),
      end: new Date(Number(endDate[0]), Number(endDate[1]) - 1, Number(endDate[2])),
    });
    setFilter();
  };

  // ⭐ Division 변경 = Gantt 비움 (filters 제거 → 쿼리키 이탈) + 컬럼 메타 재조회 (Division 종속). 자동 재조회 금지 — 재조회는 Search 버튼만
  const handleDivisionChange = useCallback(() => {
    clearFilters();
    void fetchStaticColumns([SHEETS.APPROVAL]);
  }, [clearFilters, fetchStaticColumns]);

  // ⭐ 사업부 기본값 보정 (MyDivision 첫 값. 유효값은 덮어쓰지 않는다 — SDM1010/1020 페이지 레벨 관례)
  const [divisions] = useTabComboQueries({ filters: [COMBO.DIVISION] });
  useEffect(() => {
    const codes = (divisions ?? []).map(item => String(item.CODE));
    if (codes.length === 0 || codes.includes(sc.divisionId)) return;
    setSearchCondition({ divisionId: codes[0], endCustomers: 'ALL' });
    handleDivisionChange();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [divisions, sc.divisionId]);

  const hotkeyConfig: HotkeyConfig = {
    search: hasButton('SEARCH') ? () => void handleSearch() : false,
    insert: false,
    delete: false,
    save: false,
    manual: false,
    upload: false,
    sort: false,
    filter: false,
    condition: false,
    resetCondition: false,
  };
  // ⭐ 페이지 최상위 = fragment (래퍼 div 금지 — hook #132)
  // rows.sort(function (a, b) {
  //   return a.id > b.id ? -1 : a.id > b.id ? 1 : 0;
  // });

  // ===== Status 링크 — 그 단계 화면으로 이동 + 빌드 인계 (설계서 1.2.1 — SampleProcessFlow 와 같은 계약) =====
  const handleStatusClick = useCallback(
    (row: ApprovalRow) => {
      const aprType = row[BUILD_KEY_BINDINGS.APR_TYPE];
      const menuId = STATUS_LINK_MENU[aprType];
      // 권한 없는 메뉴로 보내면 셸이 탭을 못 열어 빈 화면이 된다 — 세션 메뉴에 있을 때만 이동
      if (!menuId || !findMenuPath(menuId)) return;
      setPendingBuild({
        menuId,
        build: {
          dpjtCode: toText(row[BUILD_KEY_BINDINGS.CODE]),
          dpjtBuildNo: toText(row[BUILD_KEY_BINDINGS.BUILD_NO]),
          aprId: toText(row[BUILD_KEY_BINDINGS.APR_ID]),
        },
        seq: issueNewTabSeq(),
      });
      void navigate(`/view/${encodeURIComponent(menuId)}`, { state: { newTab: true } });
    },
    [findMenuPath, setPendingBuild, navigate]
  );

  return (
    <>
      <MainTitle
        title={title}
        menuId={MENU_ID}
        openSearchArea={openSearchArea}
        toggleOpenSearchArea={setOpenSearchArea}
      />
      {openSearchArea && (
        <SampleApprovalForm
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
      />

      <SampleApprovalGrid
        rows={rows}
        gridRef={gridRef as never}
        gridFilterRef={gridFilterRef}
        staticColumns={staticColumns[SHEETS.APPROVAL]}
        onStatusClick={handleStatusClick}
      />
    </>
  );
};
