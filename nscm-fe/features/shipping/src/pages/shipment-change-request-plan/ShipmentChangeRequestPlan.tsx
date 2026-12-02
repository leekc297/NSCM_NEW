import type { FlexGrid } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { BUTTON_TYPE } from '@foundation/constants';
import type { PageProps } from '@foundation/models';
import { GridAction, GridUtils, type EditTracker } from '@foundation/utils';
import { MainTitle, SubTitle } from '@shared/components';
import { useTabBtnPermissions, useTabProcQuery } from '@shared/hooks';
import { Panel, PanelGroup, PanelSeparator } from '@shared/panel';
import { useMessageStore, useSessionStore } from '@shared/stores';

import { useTabBusyHold } from '../../hooks/useTabBusyHold';

import { ChangeRequestPlanSubGrid } from './components/ChangeRequestPlanSubGrid';
import { OrderDetailModal, type OrderDetailContext } from './components/modals/OrderDetailModal';
import { RequestActionBar } from './components/RequestActionBar';
import { RequestInfoPanel } from './components/RequestInfoPanel';
import { ShipmentChangeRequestPlanForm } from './components/ShipmentChangeRequestPlanForm';
import { ShipmentChangeRequestPlanMainGrid } from './components/ShipmentChangeRequestPlanMainGrid';
import { ShipmentChangeRequestPlanModals } from './components/ShipmentChangeRequestPlanModals';
import { useShipmentChangeRequestPlanCellCombos } from './hooks/useShipmentChangeRequestPlanCellCombos';
import { useShipmentChangeRequestPlanRequestor } from './hooks/useShipmentChangeRequestPlanRequestor';
import { useShipmentChangeRequestPlanSaveActions } from './hooks/useShipmentChangeRequestPlanSaveActions';
import { useShipmentChangeRequestPlanToolbar } from './hooks/useShipmentChangeRequestPlanToolbar';
import { useShipmentChangeRequestPlanBaseDay } from './hooks/useShipmentChangeRequestPlanValidation';
import {
  COLUMN,
  INJECTED_COMBO,
  ITEM_POPUP_COLUMN,
  LBL,
  MENU_ID,
  MSG,
  PROJECT_POPUP_COLUMN,
  SCREEN_TEXT,
  SHEETS,
  SO_NO_POPUP_COLUMN,
} from './shipment-change-request-plan.constants';
import type { MainRow, SubRow } from './shipment-change-request-plan.types';
import styles from './ShipmentChangeRequestPlan.module.scss';
import { useShipmentChangeRequestPlanStore } from './useShipmentChangeRequestPlanStore';
import { buildMainColumns, buildSubColumns } from './utils/shipmentChangeRequestPlanColumns';
import { str, trackedWriter, type GridRowData } from './utils/shipmentChangeRequestPlanDerive';
import { isInsertedRow } from './utils/shipmentChangeRequestPlanEditLock';
import { buildCopiedRow, buildNewRow } from './utils/shipmentChangeRequestPlanInsert';
import {
  draftingNewTargets,
  submitDraftingNewSave,
} from './utils/shipmentChangeRequestPlanSave';

// 요청정보 폼 패널의 고정 높이(px 문자열). min=max 로 이 값에 고정되어 스플리터가 폼을 리사이즈하지 못한다.
//   컴팩트 폼(섹션 헤더 1줄 + 3행 + Reason Detail textarea) + 액션바가 들어갈 높이.
//   패널은 overflow:hidden 이라 모자라면 **조용히 잘린다** — 내용이 늘면 이 값도 함께 올려야 한다.
//   2026-10-08: AS-IS `usrLabel2`("Request Info") 섹션 헤더를 이식하면서 그 한 줄을 반영.
//     헤더 폰트를 16px(가운데 정렬)로 키운 분(lineHeight 1.4 -> 약 22px)까지 포함한 값이다.
//   2026-10-14: 224 -> 248. Request Complete 버튼 아래쪽이 잘려 보인다는 신고 — 폼+액션바 자연높이
//     합이 224 를 넘어 마지막 요소(액션바)가 clip 되고 있었다. +24 중 4px 은 액션바 하단 여백
//     증가분(8->12, RequestActionBar.module.scss)이고 나머지 20px 이 잘림 여유다.
//   2026-11-12: 248 -> 192. 폼 컴팩트화(섹션 헤더 제거 · 입력칸 32px · 액션바를 Reason Detail 옆으로
//     이동)로 실제 content 높이가 ~182px(.requestInfo 실측)로 줄어 패널 하단에 ~66px 빈 공간이 생겼다.
//     그 빈칸이 info 영역과 하단 그리드 사이에 보여(사용자 신고 2026-11-12) content 높이에 10px 여유만
//     더해 맞춘다 — 줄어든 만큼 위·아래 그리드가 나눠 커진다(하단 그리드가 높아져 공간을 채운다).
//     자매 SSP0201 은 별도 상수라 영향 없다(그 화면은 컴팩트화 안 됨 — 조작감 일치는 더 이상 유지 불가).
//   'Request Info' 헤더 복구(사용자 지시 2026-11-12)로 한 줄(16px·lineHeight 1.4 ≈ 22px + rowSpacing 2px)이
//     늘어 192px 에선 하단(액션바)이 잘린다 — 그만큼 폼 패널을 키운다(192 -> 218). px 고정이라 늘린 분량은
//     위·아래 그리드에서 자동으로 빠진다(사용자 요청: 윗 그리드 조금 줄이고 폼 살리기).
//   218 -> 214: 폼 콘텐츠(~206px) 아래 잔여 빈틈(info 하단 ~ 하단 그리드 간격)을 12px -> 8px 로 줄인다
//     (사용자 지시 2026-11-12). 폼이 px 고정이라 이 4px 는 위·아래 그리드로 되돌아간다.
//   214 -> 184 -> 200: 'Request Info' 헤더 삭제(~22px)와 pt/pb 12->6으로 폼 콘텐츠가 줄어 아래 빈칸이
//     info~하단그리드 간격으로 남는다 — 패널을 줄여 하단 그리드로 돌려준다. 184 는 과해(사용자 신고
//     2026-11-12) 200 으로 완화(214 대비 14px 만 하단 그리드로 환원).
//   200 -> 222: Reason Detail 2줄->3줄(height 56->78, +22px)로 폼 콘텐츠가 커진 만큼 패널도 올려
//     하단 그리드 영역은 200 시점과 동일하게 유지한다(사용자 지시 2026-11-12).
//   222 -> 218: info~하단그리드 간격 미세 축소(사용자 지시 2026-11-12) — 4px 만 하단 그리드로 환원.
//   218 -> 180: Reason Detail 3줄->2줄(height 78->56, -22px) + info~하단그리드 간격 과대 신고(2026-11-12).
//     .requestInfo 실측 content 높이 ~170px(dom_styles) 대비 패널이 218px 라 하단에 ~48px 빈칸이 남아
//     info 영역과 하단 그리드 사이가 벌어져 보였다 — content(170) + 여유 10 = 180 으로 맞춰 남던 38px 를
//     하단 그리드로 환원한다(하단 그리드가 그만큼 높아진다). px 고정이라 줄인 분량이 그대로 하단으로 간다.
//   180 -> 172: info~하단그리드 간격 추가 축소(사용자 지시 2026-11-12) — content(~170) + 여유 2 로 바짝
//     붙인다. 남던 8px 를 하단 그리드로 추가 환원.
//   172 -> 160: 행 간격을 셀 32px 로 다시 늘린 뒤 .requestInfo 실측 content 높이가 ~158px 로 줄어
//     패널(172)에 ~14px 빈칸이 다시 생겼다(사용자 신고 2026-11-12) — content(158) + 여유 2 = 160 으로
//     맞춰 남던 12px 를 하단 그리드로 환원한다.
const FORM_PANEL_SIZE = '160px';

// AS-IS GSCM.SSP.Forms.UIL/Plan/SSP0200_ShipmentChangeRequest.cs (정본 6,906행).
//   상세 매핑·dead 미이식 근거: __asis-mapping__.md / design/04_react-gap.md.
//   주의: 편집모드 모드토글(EditButton/SwitchLock)은 미이식 — 편집 기본 ON(convert-core §2.4).
//   주의: SP 6건 미이관(convert-sp 후속) — JVFlag·VP From Site·전극 소수자리 재판정·From Site 셀콤보·
//         ERP 오류확정은 런타임 실행체인 미완이다.
// 셀콤보 로딩 중 그리드 표시용 빈 배열 — 안정 참조(매 렌더 새 [] 를 주면 그 자체로 그리드가 리바인드된다).
const EMPTY_MAIN_ROWS: MainRow[] = [];

export const ShipmentChangeRequestPlan = ({ tabId, title }: PageProps<MENU_ID>) => {
  const { t } = useTranslation();
  const setAlert = useMessageStore.getState().setAlert;
  const session = useSessionStore(s => s.session);
  // 감사·세션 인자는 FE 가 실어야 한다 — /call-proc 은 세션을 주입하지 않는다.

  const mainGridRef = useRef<FlexGrid>();
  const mainFilterRef = useRef<FlexGridFilter>();
  const subGridRef = useRef<FlexGrid>();
  const subFilterRef = useRef<FlexGridFilter>();
  const editTrackerRef = useRef<EditTracker>();
  const savingRef = useRef(false);
  const popupTargetRef = useRef<{ row: GridRowData; binding: string } | null>(null);

  const sc = useShipmentChangeRequestPlanStore(s => s.searchParams);
  const setSearchParams = useShipmentChangeRequestPlanStore(s => s.setSearchParams);
  const filters = useShipmentChangeRequestPlanStore(s => s.filters);
  const setFilter = useShipmentChangeRequestPlanStore(s => s.setFilter);
  const clearFilters = useShipmentChangeRequestPlanStore(s => s.clearFilters);
  const openSearchArea = useShipmentChangeRequestPlanStore(s => s.openSearchArea);
  const setOpenSearchArea = useShipmentChangeRequestPlanStore(s => s.setOpenSearchArea);
  const staticColumns = useShipmentChangeRequestPlanStore(s => s.staticColumns);
  const fetchStaticColumns = useShipmentChangeRequestPlanStore(s => s.fetchStaticColumns);
  const fetchDayRange = useShipmentChangeRequestPlanStore(s => s.fetchDayRange);
  const singleProcess = useShipmentChangeRequestPlanStore(s => s.singleProcess);
  const requestInfo = useShipmentChangeRequestPlanStore(s => s.requestInfo);
  const setRequestInfo = useShipmentChangeRequestPlanStore(s => s.setRequestInfo);
  const clearRequestInfo = useShipmentChangeRequestPlanStore(s => s.clearRequestInfo);
  const initSessionFields = useShipmentChangeRequestPlanStore(s => s.initSessionFields);
  const fetchRequestorDept = useShipmentChangeRequestPlanStore(s => s.fetchRequestorDept);

  // 편집모드 기본 ON — mount 시 권한만 1회 결정한다. 모드 토글 state 신설 금지(convert-core §2.4).
  const { hasButton } = useTabBtnPermissions({ menuId: MENU_ID });
  const canEdit = hasButton('EDIT');

  const [openItem, setOpenItem] = useState(false);
  const [openProject, setOpenProject] = useState(false);
  // SO 주문상세 팝업 컨텍스트 — null 이면 닫힘(AS-IS 는 더블클릭 때마다 팝업을 새로 띄운다).
  const [orderDetail, setOrderDetail] = useState<OrderDetailContext | null>(null);
  const [openApproval, setOpenApproval] = useState(false);
  const [openInsertMultiple, setOpenInsertMultiple] = useState(false);
  // 저장/요청확정/요청취소 서버 작업 중 로딩 — 전역 스피너(MDIContainer useIsBusy([tabId])) 하나로 표시한다.
  //   수동 apiClient post 경로는 react-query 밖이라 전역 스피너가 안 잡힌다. 그래서 종전엔 화면이 자체
  //   오버레이(딤 + 원형)를 따로 그렸는데, 작업 뒤 재조회(refetchAll)가 전역 스피너를 켜면서 스피너가
  //   두 개로 보였다(SSP 통합테스트 2026-11-27, Request Complete). 자체 오버레이를 없애고, 작업이 도는 동안
  //   끝나지 않는 mutation 하나를 걸어 전역 스피너가 이어서 뜨게 한다 — 작업 종료와 재조회 시작이 같은
  //   순간이라 스피너가 끊기지 않는다. 구현은 공용 훅 useTabBusyHold(자매 SSP0003 과 공유).
  const setActionLoading = useTabBusyHold(tabId, 'ssp0200');

  const { data: mainData, refetch: refetchMain } = useTabProcQuery<MENU_ID, SHEETS.MAIN>({
    menuId: MENU_ID,
    sheetName: SHEETS.MAIN,
    tabId,
    filters: filters[SHEETS.MAIN],
    enabled: !!filters[SHEETS.MAIN],
  });
  // 신규 전용 조회(`GET_SHIPMENT_CHANGE_REQUEST_N`, change_type='N') — 라우팅 main/SEARCH_NEW
  //   (05_register_search_new.sql). 화면에 상시 표시하지 않고, New 저장 직후 방금 만든 확정행의
  //   서버 부여 CONFIRM_ID(+ATTRIBUTE10='I')를 얻어 2단계 DRAFTING 저장에 넘기는 용도로만 refetch 한다.
  const { refetch: refetchNew } = useTabProcQuery<MENU_ID, SHEETS.MAIN>({
    menuId: MENU_ID,
    sheetName: SHEETS.MAIN,
    procedureAction: BUTTON_TYPE.SEARCH_NEW,
    tabId,
    filters: filters[SHEETS.MAIN],
    enabled: false,
  });
  const { data: subData, refetch: refetchSub } = useTabProcQuery<MENU_ID, SHEETS.SUB>({
    menuId: MENU_ID,
    sheetName: SHEETS.SUB,
    tabId,
    filters: filters[SHEETS.SUB],
    enabled: !!filters[SHEETS.SUB],
  });

  const mainRows = useMemo<MainRow[]>(() => mainData?.o_rc1 ?? [], [mainData]);
  const subRows = useMemo<SubRow[]>(() => subData?.o_rc1 ?? [], [subData]);
  // 작성 중인 요청(하단 행)이 있으면 상단 수정·추가 등록을 막는다. AS-IS EditButton(cs:783)이
  //   siSub.RowCount==0 일 때만 편집모드로 들어가던 것의 등가다. 안내 메시지가 없는 것도 AS-IS 그대로다.
  //   주의: 요청정보 패널에는 canEdit 을 준다 — 하단 요청을 확정하려면 그쪽은 입력돼야 한다.
  const canEditMain = canEdit && subRows.length === 0;

  // 컬럼 가시성 토글·셀콤보는 폼 division(sc.divisionId) 기준이다(2026-10-26).
  //   조회 전 New 행이 division '' 콤보로 그려지던 문제 수정. div 변경 시 그리드를 비우므로 깜빡임 우려 없음.
  // const searchedDivisionId = String(filters[SHEETS.MAIN]?.divisionId ?? '');
  const gridDivisionId = sc.divisionId;

  // 셀 콤보 주입 dataMap (design 03 §1.3 D-1/D-2) — 상세 근거는 훅 헤더 주석 참조.
  const {
    mainDataMaps,
    subDataMaps,
    loadTransMode,
    loadEndCustomer,
    isTransModeLoaded,
    cellCombosLoading,
  } = useShipmentChangeRequestPlanCellCombos(gridDivisionId);

  // 조회 시 "데이터 나왔다 사라졌다" 방지(사용자 지시 2026-10-07): div 로 재조회하는 대용량 셀콤보가
  //   데이터보다 늦게 도착하면 그리드가 한 번 비워졌다 다시 그려진다. 셀콤보가 준비될 때까지 표시 데이터를
  //   미뤄 데이터·컬럼이 한 번에 나타나게 한다(전역 조회 스피너가 대기 구간을 덮는다).
  //   필수: 이 게이트는 "조회 직후 셀콤보 최초 로딩" 에만 적용한다. 셀콤보가 한 번 준비된 뒤에는
  //   편집 중 행-파라미터 조회(EndCustomer/TransMode)로 cellCombosLoading 이 다시 켜져도 그리드를
  //   비우지 않는다 — 상시로 비우면 Model 값 변경마다 그리드가 통째로 비워졌다 돌아오며 깜빡였다
  //   (2026-11-02 수정: 셀콤보 로딩에 메인 그리드 표시를 상시 묶지 않는다). combosGatedRef 는 조회
  //   (handleSearch)에서 다시 true 로 올려 "다음 조회의 최초 로딩" 을 again 게이트한다.
  const combosGatedRef = useRef(true);
  useEffect(() => {
    if (!cellCombosLoading) combosGatedRef.current = false;
  }, [cellCombosLoading]);
  const displayMainRows =
    cellCombosLoading && combosGatedRef.current ? EMPTY_MAIN_ROWS : mainRows;

  // 출하일 상·하한 기준일수(CHANGE_REQ_DAY). 미조회면 undefined -> 해당 검증은 수행하지 않는다.
  const changeReqDay = useShipmentChangeRequestPlanBaseDay();

  /**
   * shtMain 파생 컬럼셋은 **페이지가 소유한다**. 그리드 로컬 useMemo 로 두면 같은 컬럼셋이
   *   `saveWithValidation` 에 닿지 않아 div 분기로 숨긴 필수컬럼까지 필수검증 대상이 된다
   *   (`useSaveWithValidation` 은 `col.visible !== false` 로만 숨김을 제외한다).
   */
  // From/To Site·END_CUSTOMER·TRANSPORT_MODE dataMap 은 그리드 effect(MainGrid)가 col.dataMap 으로
  //   부착하므로 컬럼 빌드에서 제외한다 — 포함하면 dataMap 이 바뀔 때마다(From/To Site=division 재조회,
  //   END_CUSTOMER/TRANSPORT_MODE=행 파라미터 조회) mainColumns 가 재빌드돼 그리드가 깜빡인다
  //   (END_CUSTOMER 는 Model 값 변경마다 loadEndCustomer 가 돌아 특히 자주 — 2026-11-02 수정).
  //   나머지 주입 콤보(status/fcst/reason/division)만 굽는다 — 조회로 바뀌지 않아 참조가 안정된다.
  const statusMap = mainDataMaps[INJECTED_COMBO.SHIPMENT_STATUS];
  const fcstMap = mainDataMaps[INJECTED_COMBO.FCST_TYPE];
  const reasonMap = mainDataMaps[INJECTED_COMBO.CHANGE_REASON_CODE];
  const divisionMap = mainDataMaps[INJECTED_COMBO.DIVISION_ID];
  const bakedDataMaps = useMemo(
    () => ({
      [INJECTED_COMBO.SHIPMENT_STATUS]: statusMap,
      [INJECTED_COMBO.FCST_TYPE]: fcstMap,
      [INJECTED_COMBO.CHANGE_REASON_CODE]: reasonMap,
      [INJECTED_COMBO.DIVISION_ID]: divisionMap,
    }),
    [statusMap, fcstMap, reasonMap, divisionMap]
  );

  const mainColumns = useMemo(
    () =>
      buildMainColumns(staticColumns[SHEETS.MAIN], {
        // 가시성 토글(End Customer ↔ Project)도 폼 division 기준(위 주석).
        divisionId: gridDivisionId,
        changeType: sc.changeType,
        dataMaps: bakedDataMaps,
      }),
    [staticColumns, gridDivisionId, sc.changeType, bakedDataMaps]
  );

  // ChangeType='P' 분기 2단 헤더 라벨은 i18n 경유다(영문 하드코딩 금지).
  //   메타 기본값(Confirmed/Change)은 그대로 쓰고 'P' 일 때만 덮어쓴다(§2.1 P5·P6).
  const planLabels = useMemo(
    () => ({
      plan: t(LBL.PLAN, '_Plan'),
      confirm: t(LBL.CONFIRM, '_Confirm'),
    }),
    [t]
  );

  /** shtSub 파생 컬럼셋도 페이지가 소유한다 — 요청확정의 메타 필수검증에 같은 셋이 닿아야 한다. */
  const subColumns = useMemo(
    () => buildSubColumns(staticColumns[SHEETS.SUB], sc.changeType, subDataMaps, planLabels),
    [staticColumns, sc.changeType, subDataMaps, planLabels]
  );

  useEffect(() => {
    // 진입 자동 조회 금지 — keep-alive 잔여 filters 무효화 + 기간 기본값 + 컬럼메타 fetch.
    //   초기 mount 에서 cascade 핸들러를 부르지 않는다(AS-IS InitEvent() 가 마지막, design 02 §4.1-2).
    //   컬럼메타는 mount 마다 **무조건** refetch 한다 — store 가 persist 라서 initialized 로 게이트하면
    //   메타(INPUT_TP_CD/폭/콤보)를 고친 뒤 열려 있던 탭이 낡은 컬럼셋을 계속 쓴다(CLAUDE.md §2 체크 3항).
    clearFilters();
    initSessionFields();
    // 요청부서는 세션 축이다(AS-IS SetUserInfo cs:517~526). detail 조회 o_rc2(모델 담당자)로 채우지 않는다.
    void fetchRequestorDept();
    void fetchDayRange('');
    void fetchStaticColumns();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabId]);

  // 요청부서 보완 + 승인자 빈칸 자동채움(o_rc2) — 상세는 훅 헤더 주석.
  useShipmentChangeRequestPlanRequestor(subData);

  const refetchAll = useCallback(() => {
    // 저장 후 재조회 = FindButton 등가(master + detail 동시, hook #131).
    //   filters 가 불변인 저장 후 경로에서만 refetch 를 직접 쓴다.
    void refetchMain?.();
    void refetchSub?.();
  }, [refetchMain, refetchSub]);

  const alert = useCallback(
    (msgId: string, defaultText: string, arg?: string) => {
      // `{0}` 치환은 i18next interpolation 이 아니라 문자열 replace 다 — 공용 i18n 설정이
      //   interpolation prefix 를 바꾸지 않아(기본 `{{}}`) `{ 0: arg }` 로는 치환되지 않고
      //   '{0}' 리터럴이 그대로 노출된다. 정본 관례 = useSaveWithValidation.ts 의 .replace('{0}', …).
      void setAlert({
        type: 'alert',
        content: t(msgId, { defaultValue: defaultText }).replace('{0}', arg ?? ''),
      });
    },
    [setAlert, t]
  );

  // New 저장 성공 직후 2단계 — AS-IS GetNewERPInterface->NewNonSoNo(cs:1111/4180).
  //   `_N` 를 강제 refetch 해 방금 만든 확정행(서버 부여 CONFIRM_ID + ATTRIBUTE10='I')을 얻고,
  //   각 행을 DRAFTING 저장으로 변경요청 초안화(→ 원본 확정 status='D')한 뒤 아래(sub) grid 를 재조회한다.
  //   확정(1단계)은 이미 저장됐으므로 초안 저장 실패만 별도 안내한다(AS-IS "신규 생성 요청 실패").
  const draftNewRowsAfterSave = useCallback(
    async (changeReqNo: string) => {
      const res = await refetchNew();
      const targets = draftingNewTargets((res.data?.o_rc1 ?? []) as GridRowData[]);
      if (targets.length > 0) {
        const result = await submitDraftingNewSave(targets, {
          userId: String(session.userId ?? ''),
          userDeptId: requestInfo.requestDeptId,
          changeReqNo,
        });
        if (!result.ok || result.code !== 'S') {
          // 실패 사유를 드러낸다 — 'X'(BOD/SoldTo·ShipTo)면 SP reason, 그 외는 반환코드/통신오류.
          //   일반 문구로 뭉개면 원인을 알 수 없어 진단이 불가하다(2026-09-30 사용자 보고).
          const detail = result.message || `code=${result.code || 'ERR'}`;
          alert(SCREEN_TEXT.SAVE_REASON_DETAIL, '{0}', `New request creation failed (${detail})`);
        }
      }
      void refetchMain?.();
      void refetchSub?.();
    },
    [refetchNew, refetchMain, refetchSub, session.userId, requestInfo.requestDeptId, alert]
  );

  // FindButton(cs:757) — master + detail 동시 조회(V-09).
  const handleSearch = () => {
    if (!sc.divisionId) {
      // Division 권한 0건 = 조회 차단. TO-BE MSG00097 은 뜻이 달라 쓰지 않는다.
      alert(MSG.NO_AUTH_DIVISION, 'No authority assigned.');
      return;
    }
    // 새 조회의 셀콤보 최초 로딩을 다시 게이트한다(위 displayMainRows 주석).
    combosGatedRef.current = true;
    setFilter();
    void fetchStaticColumns();
  };

  // InsertButton(cs:765) — 내부 가드 RowCount>0. 빈 그리드에서는 삽입하지 않는다(V-12 / CP-15).
  //   복사원은 호출 시점의 포커스 행 1회 고정이다. 다건 경로에서 매 회차 selection 을 다시 읽으면
  //   GridAction 이 selection 을 옮기지 않아 2건부터 방금 삽입한 빈 행을 복사한다.
  const copySourceRow = (): GridRowData | undefined => {
    const grid = mainGridRef.current;
    if (!grid || mainRows.length === 0) return undefined;
    const source = (grid.collectionView?.sourceCollection ?? []) as GridRowData[];
    return source[Math.max(grid.selection?.row ?? 0, 0)];
  };

  // End Customer 후보 조회 + 1건이면 자동선택(AS-IS setEndCustomer). 팝업·행복사는 셀 편집 종료가 없어 여기서 건다.
  const applyEndCustomer = useCallback(
    async (rows: GridRowData[]) => {
      const first = rows[0];
      if (!first) return;
      const divisionId = str(first[COLUMN.DIVISION_ID]);
      const scmSiteId = str(first[COLUMN.TO_SITE_DESCRIPTION]);
      const itemId = str(first[COLUMN.ITEM_ID]);
      if (!divisionId || !scmSiteId || !itemId) return;
      const candidates = await loadEndCustomer({ divisionId, scmSiteId, itemId });
      if (candidates?.length !== 1) return;
      const write = trackedWriter(editTrackerRef.current);
      rows.forEach(row => write(row, COLUMN.END_CUSTOMER, str(candidates[0].CODE)));
      mainGridRef.current?.invalidate();
    },
    [loadEndCustomer]
  );

  const handleInsert = () => {
    const grid = mainGridRef.current;
    if (!grid || !canEditMain) return;
    const base = copySourceRow();
    if (!base) return;
    // GridAction.addRow(grid, buildCopiedRow(base, sc.divisionId) as never, 'above', true);
    const added = GridAction.addRow(
      grid,
      buildCopiedRow(base, sc.divisionId) as never,
      'above',
      true
    ) as GridRowData | undefined;
    if (added) void applyEndCustomer([added]);
  };

  /**
   * DeleteButton — **저장 전 신규행(CRUD_TYPE='I')만** 그리드에서 걷어낸다(사용자 지시 2026-10-03).
   *   수정중인 행과 기존 조회행은 제거도, `CRUD_TYPE='D'` 마킹도 하지 않는다 —
   *   `GridAction.removeRow` 의 2번째 인자 `deleteOnlyNew=true` 가 그 규약이다
   *   (정본 선례: admin/user-management `onDelete` / master/sales-site-project-model `handleDelete`).
   *
   *   AS-IS 차이: `DeleteButton()`(cs:706~709)은 **본문이 빈 NO-OP** 다. 기존 TO-BE 도 그 패리티를
   *   따라 `delete: () => undefined` 였는데, 넣은 신규행을 되돌릴 방법이 없어 사용자가 개선을 지시했다.
   *   기존행 삭제는 여기서도 열지 않는다 — 확정 출하계획 삭제는 이 화면의 기능이 아니고(변경요청으로만
   *   처리한다), 'D' 마킹을 열면 저장 경로가 그 행을 DRAFTING 으로 보내 ERP 전송까지 번진다.
   */
  const handleDelete = () => {
    const grid = mainGridRef.current;
    if (!grid || !canEdit) return;
    // 편집중 셀을 먼저 커밋해야 방금 찍힌 CRUD_TYPE 이 선택행 판정에 반영된다.
    grid.finishEditing();
    const selected = (GridUtils.getSelectedRows(grid) ?? []) as GridRowData[];
    if (selected.length === 0) return; // 선택 없음 — 공용 removeRow 와 같이 조용히 끝낸다.
    if (!selected.some(isInsertedRow)) {
      alert(
        SCREEN_TEXT.DELETE_INSERT_ONLY,
        'Only rows pending insert can be deleted. Saved rows cannot be removed here.'
      );
      return;
    }
    // preserveMergeManager=true — Insert 계열과 동일하게 화면 전용 머지 매니저를 지킨다.
    GridAction.removeRow(grid, true, true);
  };

  // btnNew(cs:3375) — AS-IS 가 의도적으로 RowCount>0 가드를 뺀 경로다. 빈 그리드에서도 추가된다.
  const handleNew = () => {
    const grid = mainGridRef.current;
    if (!grid || !canEditMain) return;
    GridAction.addRow(grid, buildNewRow(sc.divisionId) as never, 'above', true);
  };

  // btnInsertMultiple(cs:2924) — 팝업 건수만큼. ITEM_ID 아이콘 셀이 없는 것이 AS-IS 차이다(CP-15).
  //   세트 삽입으로 한 번에 넣는다 — handleInsert 를 n회 반복하면 2건부터 빈 행을 복사한다(addRowSet 주석).
  const handleInsertMultiple = (count: number) => {
    const grid = mainGridRef.current;
    if (!grid || !canEditMain || count <= 0) return;
    const base = copySourceRow();
    if (!base) return;
    const copied = Array.from({ length: count }, () => buildCopiedRow(base, sc.divisionId));
    // GridAction.addRowSet(grid, copied as never[], 'above', { preserveMergeManager: true });
    const added = GridAction.addRowSet(grid, copied as never[], 'above', {
      preserveMergeManager: true,
    });
    if (added) void applyEndCustomer(added as GridRowData[]);
  };

  // 팝업 대상 셀 참조 해제 — 셀 팝업을 취소한 뒤 조회조건 돋보기로 열면 결과가 이전 셀에 쓰이는 것을 막는다.
  const clearPopupTarget = useCallback(() => {
    popupTargetRef.current = null;
  }, []);

  const handlePopupCellDblClick = useCallback((row: GridRowData, binding: string) => {
    popupTargetRef.current = { row, binding };
    if (binding === ITEM_POPUP_COLUMN) setOpenItem(true);
    else if (binding === PROJECT_POPUP_COLUMN) setOpenProject(true);
  }, []);

  // ERP_SO_NO 더블클릭 -> SO 주문상세 팝업(AS-IS SSP0300_OrderDetailPopup, cs:4858~4878).
  //   AS-IS 는 값이 있을 때만 열고 Form_Load(Division/ErpSoNo/ConfirmId/ItemId, "N") 를 넘긴다 —
  //   값 유무 가드는 그리드(ShipmentChangeRequestPlanMainGrid)가 이미 수행한다.
  //   CHANGE_REQ_NO(SCM0002_ShipmentPlanRequestPopup) 드릴다운은 여전히 미구현 — 04 확인필요 유지.
  const handleDrillDown = useCallback((row: GridRowData, binding: string) => {
    if (binding !== SO_NO_POPUP_COLUMN) return;
    setOrderDetail({
      divisionId: str(row[COLUMN.DIVISION_ID]),
      erpSoNo: str(row[COLUMN.ERP_SO_NO]),
      confirmId: str(row[COLUMN.CONFIRM_ID]),
      itemId: str(row[COLUMN.ITEM_ID]),
    });
  }, []);

  const handleBlocked = useCallback(
    (msgId: string, defaultText: string, arg?: string) => alert(msgId, defaultText, arg),
    [alert]
  );

  const writeCell = (value: string, nameValue?: string, nameCol?: string) => {
    const target = popupTargetRef.current;
    if (!target) return;
    const prev = target.row[target.binding];
    if (prev !== value) {
      editTrackerRef.current?.storeChange(
        target.row as never,
        target.binding,
        prev as never,
        value as never
      );
      target.row[target.binding] = value;
      if (nameCol && nameValue !== undefined) target.row[nameCol] = nameValue;
      mainGridRef.current?.invalidate();
      // 팝업으로 넣은 Model 은 그리드의 ITEM_ID 편집 종료 트리거를 타지 않는다.
      if (target.binding === ITEM_POPUP_COLUMN) void applyEndCustomer([target.row]);
    }
    popupTargetRef.current = null;
  };

  const { handleSave, handleRequestComplete, handleCancel } =
    useShipmentChangeRequestPlanSaveActions({
      mainGridRef,
      editTrackerRef,
      savingRef,
      // 파생 컬럼셋(숨김 반영본)을 넘긴다 — store raw 를 넘기면 숨긴 필수컬럼이 검증 대상이 된다.
      staticColumns: mainColumns,
      subColumns,
      requestInfo,
      subRows: subRows as unknown as GridRowData[],
      changeType: sc.changeType,
      changeReqDay,
      alert,
      translate: (key, defaultValue) => t(key, { defaultValue }),
      confirm: async (msgId, defaultText) =>
        !!(await setAlert({ type: 'confirm', content: t(msgId, { defaultValue: defaultText }) })),
      refetchAll,
      draftNewRowsAfterSave,
      clearRequestInfo,
      setRequestNo: requestNo => setRequestInfo({ requestNo }),
      setSaving: setActionLoading,
    });

  const { hotkeyConfig } = useShipmentChangeRequestPlanToolbar({
    hasButton,
    onSearch: handleSearch,
    onInsert: handleInsert,
    // 하단 조회가 끝나기 전에 만든 변경분이 남아 있어도 저장되지 않게 여기서도 막는다.
    onSave: () => {
      if (subRows.length === 0) handleSave();
    },
    onDelete: handleDelete,
  });

  return (
    <>
      <MainTitle
        title={title}
        menuId={MENU_ID}
        openSearchArea={openSearchArea}
        toggleOpenSearchArea={setOpenSearchArea}
      />
      {openSearchArea && (
        <ShipmentChangeRequestPlanForm
          onSearch={handleSearch}
          onItemSearch={() => {
            // 조회조건 경로 — 직전에 셀 팝업을 열고 취소했을 수 있으므로 대상 셀 참조를 먼저 끊는다.
            clearPopupTarget();
            setOpenItem(true);
          }}
        />
      )}
      <SubTitle
        menuId={MENU_ID}
        grid={mainGridRef}
        gridFilter={mainFilterRef}
        dataCount={mainRows.length}
        excelFileName='ShipmentChangeRequest'
        useHotkey={true}
        hotkeyConfig={hotkeyConfig}
        searchParam={sc}
        // New / Insert Multiple 은 AS-IS 조회영역 우측 버튼(design 01 §5.1)이나, 사용자 지시(2026-09-30)로
        //   BtnArea(SubTitle) 로 이동. INSERT 권한이 있을 때만 노출(Single Process 체크박스는 조회영역 유지).
        customButtons={
          hasButton('INSERT')
            ? [
                { label: t(SCREEN_TEXT.NEW, { defaultValue: 'New' }), action: handleNew },
                {
                  label: t(SCREEN_TEXT.INSERT_MULTIPLE, { defaultValue: 'Insert Multiple' }),
                  action: () => {
                    if (canEditMain) setOpenInsertMultiple(true);
                  },
                },
              ]
            : undefined
        }
      />

      {/* 상/하 3분할: Grid1(main) / 요청정보 폼(고정) / Grid2(sub).
          사용자 지시 2026-09-29: 폼은 고정, 스플리터는 두 그리드만 커지고 줄어들게 한다.
          → 폼 Panel 을 px 고정(min=max=FORM_PANEL_SIZE)으로 두면 위·아래 스플리터가 각각 Grid1·Grid2 만
          리사이즈한다(폼 높이 불변). 그리드는 %(숫자) 기본크기 — 나머지 공간을 나눠 갖는다.
          (react-resizable-panels 4.7.1 은 px 문자열 크기를 지원한다.) */}
      <div className={styles.splitWrapper}>
        <PanelGroup className={styles.panelGroup} orientation='vertical'>
          {/* Grid1 (main) — 리사이즈 대상. 하단 그리드를 키우기 위해 상단을 px 로 고정한다(사용자 지시
              2026-11-12). % 로 상·하 합 100 을 주면 폼(px 고정)이 끼어 총합이 100 을 넘고, 라이브러리가
              제약을 맞추느라 하단을 minSize 까지 깎는다(상단 80:하단 20 현상). → 상단만 px defaultSize 로
              작게 고정하고, 하단은 defaultSize 미지정 → 폼·상단 두 px 를 뺀 나머지를 하단이 전부 가져간다.
              260 -> 200: 상단 그리드를 줄이고 하단 그리드를 키운다(사용자 지시 2026-11-12). 줄인 60px 는
              하단 그리드로 환원된다(하단은 나머지를 전부 가져가므로). */}
          <Panel defaultSize='200px' minSize='10%'>
            <div className={styles.mainPane}>
              <ShipmentChangeRequestPlanMainGrid
                rows={displayMainRows}
                gridRef={mainGridRef}
                gridFilterRef={mainFilterRef}
                editTrackerRef={editTrackerRef}
                singleProcess={singleProcess}
                canEdit={canEditMain}
                columns={mainColumns}
                dataMaps={mainDataMaps}
                changeReqDay={changeReqDay}
                loadTransMode={loadTransMode}
                loadEndCustomer={loadEndCustomer}
                isTransModeLoaded={isTransModeLoaded}
                onPopupCellDblClick={handlePopupCellDblClick}
                onDrillDown={handleDrillDown}
                onBlocked={handleBlocked}
              />
            </div>
          </Panel>

          <PanelSeparator className={styles.splitBar} />

          {/* 요청정보 폼 + 액션바 — px 고정(리사이즈 비대상). min=max 로 스플리터가 이 패널을 건드리지 못한다. */}
          <Panel defaultSize={FORM_PANEL_SIZE} minSize={FORM_PANEL_SIZE} maxSize={FORM_PANEL_SIZE}>
            {/* 액션바(Request Complete/Cancel)는 Reason Detail 옆 우측 빈칸에 배치 — 사용자 지시
                2026-11-12. RequestInfoPanel 의 actionSlot 으로 넘겨 폼 그리드 안에서 함께 흐르게 한다. */}
            <div className={styles.formPane}>
              <div className={styles.requestInfo}>
                <RequestInfoPanel
                  requestInfo={requestInfo}
                  canEdit={canEdit}
                  canSearchApproval={hasButton('EDIT')}
                  onChange={setRequestInfo}
                  onApprovalSearch={() => setOpenApproval(true)}
                  actionSlot={
                    <RequestActionBar
                      canRequestComplete={hasButton('SAVE')}
                      canCancel={hasButton('DELETE')}
                      onRequestComplete={handleRequestComplete}
                      onCancel={handleCancel}
                    />
                  }
                />
              </div>
            </div>
          </Panel>

          <PanelSeparator className={styles.splitBar} />

          {/* Grid2 (sub) — 리사이즈 대상. defaultSize 미지정 → 폼·상단(둘 다 px)을 뺀 나머지를 전부 가져간다
              (하단을 크게). */}
          <Panel minSize='10%'>
            <div className={styles.subPane}>
              <ChangeRequestPlanSubGrid
                rows={subRows}
                gridRef={subGridRef}
                gridFilterRef={subFilterRef}
                columns={subColumns}
              />
            </div>
          </Panel>
        </PanelGroup>
      </div>

      <ShipmentChangeRequestPlanModals
        divisionId={sc.divisionId}
        openItem={openItem}
        openProject={openProject}
        openApproval={openApproval}
        openInsertMultiple={openInsertMultiple}
        calledFromCell={!!popupTargetRef.current}
        // 셀에서 열 때 그 행의 기존 Model 값을 사전조회로 넘긴다(값이 있으면 팝업이 그 값으로 필터).
        //   조회조건에서 열 때는 빈 값 — 전체 조회(종전 동작).
        itemSearchValue={
          popupTargetRef.current ? str(popupTargetRef.current.row[ITEM_POPUP_COLUMN]) : ''
        }
        setOpenItem={setOpenItem}
        setOpenProject={setOpenProject}
        setOpenApproval={setOpenApproval}
        setOpenInsertMultiple={setOpenInsertMultiple}
        clearPopupTarget={clearPopupTarget}
        writeCell={writeCell}
        setSearchItemId={itemId => setSearchParams({ itemId })}
        setRequestInfo={setRequestInfo}
        onInsertMultiple={handleInsertMultiple}
      />

      {/* ERP_SO_NO 더블클릭 드릴다운 — SO 주문상세(AS-IS SSP0300_OrderDetailPopup) */}
      <OrderDetailModal
        open={orderDetail !== null}
        data={orderDetail}
        onClose={() => setOrderDetail(null)}
      />
    </>
  );
};
