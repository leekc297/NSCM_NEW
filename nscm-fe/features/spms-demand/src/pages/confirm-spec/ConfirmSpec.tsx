import type { FlexGrid as FlexGridType } from '@mescius/wijmo.grid';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { apiClient } from '@foundation/apis';
import type { PageProps } from '@foundation/models';
import { type EditTracker, GridUtils } from '@foundation/utils';
import { MainTitle } from '@shared/components';
import { useTabBtnPermissions, useTabProcQuery } from '@shared/hooks';
import { useMessageStore, useSessionStore } from '@shared/stores';

import { PicUserPopup } from '../../components/sample-approval';
import { SampleProcessFlow } from '../../components/sample-process-flow';
import { SampleStatusTree, type SelectedBuild } from '../../components/sample-status-tree';
import { toText } from '../../lib/call-proc';
import {
  takePendingBuild,
  usePendingBuildMountSeq,
  usePendingBuildStore,
} from '../../lib/pendingBuild';
import { isSampleAuthEditable } from '../../lib/sampleAuth';
import { SAMPLE_AUTH } from '../../lib/sampleAuth';
import {
  callSavePicAuth,
  collectMissAuth,
  type SaveSampleDemandResult,
} from '../production-request/utils/production-request.api';

import { DoeSheetPopup } from './components/DoeSheetPopup';
import { ProdQtyGrid } from './components/ProdQtyGrid';
import { SampleDemandPanel } from './components/SampleDemandPanel';
import { MgmtNoHeader, SpecConfirmPanel } from './components/SpecConfirmPanel';
import { useSpecDraft } from './components/useSpecDraft';
import { YieldSummaryGrid } from './components/YieldSummaryGrid';
import {
  BTN,
  COLUMN_SHEET,
  DEMAND_CONFIRM_BINDING,
  DEMAND_CONFIRM_ON,
  LBL,
  MENU_ID,
  MENU_ID2010,
  MSG,
  SHEETS,
} from './confirm-spec.constants';
import type {
  BuildRow,
  DemandRow,
  DoeCellRow,
  DoeFlagRow,
  ProcessRow,
  QtyRow,
  RateRow,
  SpecRow,
  TreeRow,
  YldRow,
} from './confirm-spec.types';
import styles from './ConfirmSpec.module.scss';
import { useConfirmSpecStore } from './useConfirmSpecStore';
import {
  callCancelSpec,
  callConfirmSpec,
  callSaveDoe,
  callSaveSpec,
  callSaveStock,
  type SaveSpecPayload,
  type SaveStockPayload,
} from './utils/confirm-spec.api';
import {
  toConfirmSpecPayload,
  toSaveDoePayload,
  toSaveSpecPayload,
  toSaveStockPayload,
  toSelectedDemand,
} from './utils/confirm-spec.payload';

// SDM2030 Confirm Spec. (샘플 수요 > 샘플제작 요청 > Spec. — ROUTE_PATH 'spms-demand/confirm-spec').
//   ⭐ 정본 원천 = sdm2030/SDM2030_ConfirmSpec_화면설계서_20260902.xlsx + 사내 DB sdm2030/SDM2030_PKG.txt
//     + 우측 Spec. 표 = sdm2030/SPEC_수정 Layout 참조.xlsx (2026-10-07).
//   조회조건(SearchArea) 없음 — 좌측 샘플 현황 Tree(SDM2010 공유)의 빌드 No. 선택이 조회 트리거.
//   좌측 = Tree(공용) / 상단 = ProcessFlow(공용) / 좌 패널 = 빌드 헤더(공용 SampleBuildHeader) + 요청 리스트 + DOE
//   우측 = 관리 No. 헤더(이동·버튼, 고정) + 스크롤 1개 { [3. 샘플별 SPEC] Spec. 정보(고정 레이아웃) → [4. 샘플별 생산 수량 점검] 생산량 그리드 } (2026-09-10).
//   ⭐ [저장] (확인 버튼 왼쪽, 2026-10-07) = 저장 SP 2본을 순서대로 부른다 (각 영역에 변경이 있을 때만):
//     ① P_SDM2030_SAVE_SPEC_N_PROD_QTY (배치 수 환산자 1batch 고형분량 3칸 — 조회값/입력값 쌍)
//     ② P_SDM2030_SAVE_OPER_STOCK_QTY (하단 재고사용 변경행)
//   ⭐ [확인] = P_SDM2030_CNF_SPEC_ONLY (2026-10-07 — 확인 c-DN 버전 확정 + SP 내부에서 생산량 재계산).
//      저장 안 한 편집이 있으면 [저장]과 같은 두 SP 를 먼저 부르고 확정한다 (재계산이 재고사용 원장을 읽기 때문).
//   ⭐ [취소] = P_SDM2030_CANCEL_CNFM_SPEC — 선택 관리 No. 의 확인을 되돌린다 (스칼라 단건).
//   ⭐ 버튼은 택일 (2026-09-16 사용자 요청): 좌측 그리드에서 클릭한 행의 확인값(SPEC_CNF_FLAG) 'Y' 면 [취소]만, 아니면 [저장][확인].
//      확인된 행은 1batch 고형분량·재고사용 편집도 잠긴다 (취소 후 수정). 확인/취소 성공 → refreshSelected 로 좌측 확인값이 갱신되며 버튼이 바뀐다.
export const ConfirmSpec = ({ tabId, title }: PageProps<MENU_ID>) => {
  const { t } = useTranslation();

  const demandGridRef = useRef<FlexGridType<DemandRow>>(null);
  const qtyGridRef = useRef<FlexGridType<QtyRow>>(null);
  const qtyTrackerRef = useRef<EditTracker>(undefined);

  const setAlert = useMessageStore.getState().setAlert;
  const setToast = useMessageStore.getState().setToast;
  const confirmMsg = useCallback(
    (msgId: string, fallback: string) => setAlert({ type: 'confirm', content: t(msgId, fallback) }),
    [setAlert, t]
  );
  const alertMsg = useCallback(
    (msgId: string, fallback: string) => {
      void setAlert({ type: 'alert', content: t(msgId, fallback) });
    },
    [setAlert, t]
  );

  // Store selector — 개별 selector 로만 구독 (객체 통째 destructuring 금지 규칙)
  const filters = useConfirmSpecStore(s => s.filters);
  const selected = useConfirmSpecStore(s => s.selected);
  const selectedDemand = useConfirmSpecStore(s => s.selectedDemand);
  const inProgressOnly = useConfirmSpecStore(s => s.inProgressOnly);
  const staticColumns = useConfirmSpecStore(s => s.staticColumns);
  const setTreeFilter = useConfirmSpecStore(s => s.setTreeFilter);
  const selectBuild = useConfirmSpecStore(s => s.selectBuild);
  const clearBuild = useConfirmSpecStore(s => s.clearBuild);
  const selectDemand = useConfirmSpecStore(s => s.selectDemand);
  const refreshSelected = useConfirmSpecStore(s => s.refreshSelected);
  const refreshSpec = useConfirmSpecStore(s => s.refreshSpec);
  const setDoeFilter = useConfirmSpecStore(s => s.setDoeFilter);
  const setInProgressOnly = useConfirmSpecStore(s => s.setInProgressOnly);
  const fetchStaticColumns = useConfirmSpecStore(s => s.fetchStaticColumns);

  const sesDivisionId = useSessionStore.getState().session.div ?? '';
  const { hasButton } = useTabBtnPermissions({ menuId: MENU_ID }); // SPMS Administrator / Planner

  // ===== 조회 — filters 는 store 보관 참조만 (인라인 객체 금지 — 참조 비교 함정) =====
  const { data: treeData } = useTabProcQuery<MENU_ID, SHEETS.TREE>({
    menuId: MENU_ID,
    sheetName: SHEETS.TREE,
    tabId,
    filters: filters[SHEETS.TREE],
    enabled: !!filters[SHEETS.TREE],
  });
  const { data: processData } = useTabProcQuery<MENU_ID, SHEETS.PROCESS>({
    menuId: MENU_ID,
    sheetName: SHEETS.PROCESS,
    tabId,
    filters: filters[SHEETS.PROCESS],
    enabled: !!filters[SHEETS.PROCESS],
  });
  // 빌드 헤더 — PKG_SDM2010.P_SDM2010_GET_PJT_SAMPLE_BUILD (SDM2010/SDM2020 과 같은 SP, 2026-09-10 통일)
  const { data: buildData } = useTabProcQuery<MENU_ID, SHEETS.BUILD>({
    menuId: MENU_ID,
    sheetName: SHEETS.BUILD,
    tabId,
    filters: filters[SHEETS.BUILD],
    enabled: !!filters[SHEETS.BUILD],
  });
  const { data: demandData } = useTabProcQuery<MENU_ID, SHEETS.DEMAND>({
    menuId: MENU_ID,
    sheetName: SHEETS.DEMAND,
    tabId,
    filters: filters[SHEETS.DEMAND],
    enabled: !!filters[SHEETS.DEMAND],
  });
  const { data: doeFlagData } = useTabProcQuery<MENU_ID, SHEETS.DOEFLAG>({
    menuId: MENU_ID,
    sheetName: SHEETS.DOEFLAG,
    tabId,
    filters: filters[SHEETS.DOEFLAG],
    enabled: !!filters[SHEETS.DOEFLAG],
  });
  const { data: specData } = useTabProcQuery<MENU_ID, SHEETS.SPEC>({
    menuId: MENU_ID,
    sheetName: SHEETS.SPEC,
    tabId,
    filters: filters[SHEETS.SPEC],
    enabled: !!filters[SHEETS.SPEC],
  });
  const { data: doeData } = useTabProcQuery<MENU_ID, SHEETS.DOE>({
    menuId: MENU_ID,
    sheetName: SHEETS.DOE,
    tabId,
    filters: filters[SHEETS.DOE],
    enabled: !!filters[SHEETS.DOE],
  });

  const treeRows = useMemo<TreeRow[]>(() => treeData?.data ?? [], [treeData]);
  const processRows = useMemo<ProcessRow[]>(() => processData?.data ?? [], [processData]);
  const buildRow: BuildRow | undefined = buildData?.data?.[0];
  const demandRows = useMemo<DemandRow[]>(() => demandData?.down ?? [], [demandData]);
  const rateRow: RateRow | undefined = demandData?.rate?.[0];
  const rate = Number(toText(rateRow?.SPEC_CONFIRM_RATE));
  const doeFlagRow: DoeFlagRow | undefined = doeFlagData?.data?.[0];
  const doeFlag = toText(doeFlagRow?.DOE_FLAG);
  const specRow: SpecRow | undefined = specData?.data?.[0];
  const qtyRows = useMemo<QtyRow[]>(() => specData?.qty ?? [], [specData]);
  const yldRows = useMemo<YldRow[]>(() => specData?.yld ?? [], [specData]);
  const doeCells = useMemo<DoeCellRow[]>(() => doeData?.data ?? [], [doeData]);

  // 1batch 고형분량 편집 초안 — 조회 결과가 바뀌면 서버값으로 되돌린다
  const [specDraft, setSpecDraft, specDirty] = useSpecDraft(specRow);

  // 재조회 = EditTracker clear (서버 커서가 새 단일 원천)
  useEffect(() => {
    if (!specData) return;
    qtyTrackerRef.current?.clearChanges();
  }, [specData]);

  // mount 시 admin 메타 fetch + Tree 조회 (조회 버튼이 없는 화면 — 진입 즉시)
  useEffect(() => {
    void fetchStaticColumns([COLUMN_SHEET.DEMAND, COLUMN_SHEET.QTY, COLUMN_SHEET.YLD]);
    setTreeFilter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabId]);

  // 수정 pending — 1batch 고형분량 초안 + 생산량 그리드 (EditTracker 원본 + CRUD_TYPE 행 스캔)
  const hasPendingChanges = () =>
    specDirty ||
    (qtyTrackerRef.current?.getOriginalValues()?.size ?? 0) > 0 ||
    GridUtils.isDirty(qtyGridRef.current);

  const confirmPending = async () =>
    !hasPendingChanges() ||
    confirmMsg(MSG.PENDING_SEARCH_CONFIRM, '_수정 중인 내용이 있습니다. 조회하시겠습니까?');

  // ===== Tree 빌드 No. 선택 — process/demand/doeflag 필터 확정 =====
  const handleSelectBuild = (next: SelectedBuild) => {
    if (selected?.dpjtCode === next.dpjtCode && selected?.dpjtBuildNo === next.dpjtBuildNo) return;
    void (async () => {
      if (!(await confirmPending())) return;
      qtyTrackerRef.current?.clearChanges();
      selectBuild(next);
    })();
  };

  // ===== Tree 프로젝트 노드 클릭 — 선택 해제 = 좌·우 전부 Clear (초기 상태) =====
  const handleSelectProject = () => {
    if (!selected) return;
    void (async () => {
      if (!(await confirmPending())) return;
      qtyTrackerRef.current?.clearChanges();
      clearBuild();
    })();
  };

  // ⭐ 다른 단계 화면의 ProcessFlow 클릭으로 인계된 빌드 — 이 화면 앞으로 온 것만 1회 소비해 바로 선택
  const pendingBuild = usePendingBuildStore(s => s.pending);
  const pendingMountSeq = usePendingBuildMountSeq();
  useEffect(() => {
    const build = takePendingBuild(MENU_ID, pendingMountSeq);
    if (build) handleSelectBuild(build);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingBuild]);

  // ===== 좌측 생산코드 클릭 → 우측 [3.] 조회 =====
  const handleSelectDemand = (row: DemandRow | undefined) => {
    const next = toSelectedDemand(row, selected?.dpjtBuildNo ?? '');
    if (!next) return;
    if (selectedDemand?.dpjtMgmtNo === next.dpjtMgmtNo) return;
    void (async () => {
      if (!(await confirmPending())) return;
      qtyTrackerRef.current?.clearChanges();
      selectDemand(next);
    })();
  };

  // 관리 No. '<' '>' 이동 — 좌측 [1.] 그리드 행 순서(커서 순서)의 이전/다음 행을 골라 생산코드 클릭과 같은 조회를 탄다
  //   (2026-09-10 사용자 요청 — 커서 DPJT_MGMT_NO_PREV/NEXT 는 쓰지 않는다). 끝 행이면 그 방향은 빈 값 = 버튼 비활성.
  const selectedDemandIndex = useMemo(
    () =>
      selectedDemand
        ? demandRows.findIndex(row => toText(row.DPJT_MGMT_NO).trim() === selectedDemand.dpjtMgmtNo)
        : -1,
    [demandRows, selectedDemand]
  );
  const prevDemandRow = selectedDemandIndex > 0 ? demandRows[selectedDemandIndex - 1] : undefined;
  const nextDemandRow =
    selectedDemandIndex >= 0 && selectedDemandIndex < demandRows.length - 1
      ? demandRows[selectedDemandIndex + 1]
      : undefined;
  const handleMoveMgmtNo = (dpjtMgmtNo: string) => {
    if (!dpjtMgmtNo) return;
    handleSelectDemand(demandRows.find(row => toText(row.DPJT_MGMT_NO).trim() === dpjtMgmtNo));
  };

  // ===== 저장 payload 2본 — 각 영역에 변경이 있을 때만 (없으면 null) =====
  const buildSavePayloads = (): {
    specPayload: SaveSpecPayload | null;
    stockPayload: SaveStockPayload | null;
  } => {
    const stockRows = (qtyGridRef.current?.collectionView?.sourceCollection ??
      qtyRows) as unknown as QtyRow[];
    return {
      specPayload: specDirty ? toSaveSpecPayload(specRow, specDraft, sesDivisionId) : null,
      stockPayload: toSaveStockPayload(stockRows, sesDivisionId),
    };
  };

  // 저장 SP 2본 순차 호출 — ① Spec.(1batch 고형분량) → ② 재고사용. 처리건수 합을 돌려준다
  //   (실패 시 null — 실패 알림과, 앞 SP 가 이미 COMMIT 됐으면 [3.] 재조회까지 여기서 끝낸다)
  const runSave = async (
    specPayload: SaveSpecPayload | null,
    stockPayload: SaveStockPayload | null
  ): Promise<number | null> => {
    let event = 0;
    if (specPayload) {
      const specResult = await callSaveSpec(specPayload);
      if (!specResult.ok) {
        void setAlert({
          type: 'alert',
          content: specResult.message || t(MSG.SAVE_FAIL, '_저장에 실패하였습니다.'),
        });
        return null;
      }
      event += specResult.event;
    }
    if (stockPayload) {
      const stockResult = await callSaveStock(stockPayload);
      if (!stockResult.ok) {
        void setAlert({
          type: 'alert',
          content: stockResult.message || t(MSG.SAVE_FAIL, '_저장에 실패하였습니다.'),
        });
        if (specPayload) refreshSpec(); // 앞 SP 는 이미 COMMIT — 원장 상태와 정합시킨다
        return null;
      }
      event += stockResult.event;
    }
    return event;
  };

  // ===== [저장] — 1batch 고형분량 + 재고사용 (저장 SP 2본) =====
  const handleSave = () => {
    if (!specRow) {
      alertMsg(MSG.NO_SELECTION, '_선택한 항목이 없습니다.');
      return;
    }
    const { specPayload, stockPayload } = buildSavePayloads();
    if (!specPayload && !stockPayload) {
      alertMsg(MSG.NO_CHANGES, '_수정한 내용이 없습니다.');
      return;
    }

    void (async () => {
      if (!(await confirmMsg(MSG.SAVE_CONFIRM, '_저장 하시겠습니까?'))) return;
      const event = await runSave(specPayload, stockPayload);
      if (event === null) return;
      if (event === 0) {
        // EVENT 0 — 처리된 건 없음 (허위성공 방지: 성공 토스트 금지)
        alertMsg(MSG.NO_CHANGES, '_수정한 내용이 없습니다.');
        return;
      }
      setToast({ type: 'success', message: t(MSG.SAVED, '_성공적으로 저장되었습니다!') });
      qtyTrackerRef.current?.clearChanges();
      refreshSpec(); // 저장값 기준으로 [3.] 환산자 계산값·[4.] 재고사용을 다시 받는다
    })();
  };

  // ===== [확인] — Spec. 확정 (P_SDM2030_CNF_SPEC_ONLY). 저장 안 한 편집이 있으면 저장 SP 2본을 먼저 =====
  const handleConfirm = () => {
    const payload = toConfirmSpecPayload(specRow, sesDivisionId);
    if (!payload) {
      alertMsg(MSG.NO_SELECTION, '_선택한 항목이 없습니다.');
      return;
    }
    const { specPayload, stockPayload } = buildSavePayloads();
    if (specRow?.CASE_NO === null || specRow?.CASE_NO === '' || specRow?.CASE_NO === undefined) {
      void setAlert({
        type: 'alert',
        content: t(MSG.CASE_NO_CONFIRM, '_c-DN Design Case No 가 없어 확정 불가 합니다.'),
      });
      return;
    }
    if (
      specRow?.CELL_MOD_FLAG === 'Y' &&
      (specDraft?.CELL_MOD_VAL === null ||
        specDraft?.CELL_MOD_VAL === '' ||
        specDraft?.CELL_MOD_VAL === undefined)
    ) {
      void setAlert({
        type: 'alert',
        content: t(MSG.REQUIRED_VALUE, '_{0} value is required.').replace(
          '{0}',
          'Cell/Module' // '상/하층 1batch 고형분량-음극'
        ),
      });
      return;
    }
    if (
      specRow?.MOD_PAK_FLAG === 'Y' &&
      (specDraft?.MOD_PAK_VAL === null ||
        specDraft?.MOD_PAK_VAL === '' ||
        specDraft?.MOD_PAK_VAL === undefined)
    ) {
      void setAlert({
        type: 'alert',
        content: t(MSG.REQUIRED_VALUE, '_{0} value is required.').replace(
          '{0}',
          'Module/Pack' // '상/하층 1batch 고형분량-음극'
        ),
      });
      return;
    }
    if (specDraft.AN_1BATCH_TOP === null || specDraft.AN_1BATCH_TOP === '') {
      void setAlert({
        type: 'alert',
        content: t(MSG.REQUIRED_VALUE, '_{0} value is required.').replace(
          '{0}',
          '고형분량' // '상/하층 1batch 고형분량-음극'
        ),
      });
      return;
    }
    if (specDraft.AN_1BATCH_DOWN === null || specDraft.AN_1BATCH_DOWN === '') {
      void setAlert({
        type: 'alert',
        content: t(MSG.REQUIRED_VALUE, '_{0} value is required.').replace(
          '{0}',
          '고형분량' //'상/하층 1batch 고형분량-음극'
        ),
      });
      return;
    }
    if (specDraft.CA_1BATCH_TOT === null || specDraft.CA_1BATCH_TOT === '') {
      void setAlert({
        type: 'alert',
        content: t(MSG.REQUIRED_VALUE, '_{0} value is required.').replace(
          '{0}',
          '고형분량' //'Total 1batch 고형분량-양극'
        ),
      });
      return;
    }

    void (async () => {
      if (!(await confirmMsg(MSG.SPEC_CONFIRM, '_확정 하시겠습니까?'))) return;
      if (specPayload || stockPayload) {
        if ((await runSave(specPayload, stockPayload)) === null) return;
      }
      const confirmResult = await callConfirmSpec(payload);
      if (!confirmResult.ok) {
        void setAlert({
          type: 'alert',
          content: confirmResult.message || t(MSG.SAVE_FAIL, '_저장에 실패하였습니다.'),
        });
        if (specPayload || stockPayload) refreshSpec(); // 저장분은 이미 COMMIT — 원장 상태와 정합시킨다
        return;
      }
      if (confirmResult.event === 0) {
        // EVENT 0 — 처리된 건 없음 (허위성공 방지: 성공 토스트 금지)
        alertMsg(MSG.NO_CHANGES, '_수정한 내용이 없습니다.');
        if (specPayload || stockPayload) refreshSpec(); // 저장분은 이미 COMMIT
        return;
      }
      setToast({ type: 'success', message: t(MSG.SAVED, '_성공적으로 저장되었습니다!') });
      qtyTrackerRef.current?.clearChanges();
      refreshSelected(); // 좌측 확인 표시·진척률·Process 단계 + [4.] 재계산 생산량까지 함께 갱신
    })();
  };

  // ===== [취소] — Spec. 확인 취소 (키 = 좌측에서 선택한 수요행. 셀당 m 초안·재고사용 편집은 보내지 않는다) =====
  const handleCancel = () => {
    if (!selectedDemand || !specRow) {
      alertMsg(MSG.NO_SELECTION, '_선택한 항목이 없습니다.');
      return;
    }
    void (async () => {
      if (!(await confirmMsg(MSG.CANCEL_CONFIRM, '_확정을 취소하시겠습니까?'))) return;
      const result = await callCancelSpec({ ...selectedDemand, sesDivisionId });
      if (!result.ok) {
        void setAlert({
          type: 'alert',
          content: result.message || t(MSG.SAVE_FAIL, '_저장에 실패하였습니다.'),
        });
        return;
      }
      if (result.event === 0) {
        // EVENT 0 — 취소된 건 없음 (미확인 상태 등. 허위성공 방지: 성공 토스트 금지)
        alertMsg(MSG.NO_CHANGES, '_수정한 내용이 없습니다.');
        return;
      }
      setToast({ type: 'success', message: t(MSG.SAVED, '_성공적으로 저장되었습니다!') });
      qtyTrackerRef.current?.clearChanges();
      refreshSelected(); // 좌측 확인 표시·진척률·Process 단계 + 우측 확인버전까지 함께 갱신
    })();
  };

  // ===== DOE 상세 팝업 =====
  const [doeOpen, setDoeOpen] = useState(false);
  const handleOpenDoe = () => {
    setDoeFilter(true);
    setDoeOpen(true);
  };
  const handleCloseDoe = () => {
    setDoeOpen(false);
    setDoeFilter(false);
  };
  const handleSaveDoe = async (cells: DoeCellRow[]): Promise<boolean> => {
    const payload = toSaveDoePayload(cells, {
      dpjtCode: selected?.dpjtCode ?? '',
      sesDivisionId,
    });
    if (!payload) {
      alertMsg(MSG.NO_CHANGES, '_수정한 내용이 없습니다.');
      return false;
    }
    if (!(await confirmMsg(MSG.SAVE_CONFIRM, '_저장 하시겠습니까?'))) return false;
    const result = await callSaveDoe(payload);
    if (!result.ok) {
      void setAlert({
        type: 'alert',
        content: result.message || t(MSG.SAVE_FAIL, '_저장에 실패하였습니다.'),
      });
      return false;
    }
    setToast({ type: 'success', message: t(MSG.SAVED, '_성공적으로 저장되었습니다!') });
    refreshSelected(); // DOE 등록여부 갱신
    return true;
  };

  // ⭐ 빌드 권한 (build 커서 DPJT_AUTH_TYPE — lib/sampleAuth, 2026-09-10 사용자 확정):
  //   ADMIN/WRITE = 전부 가능 / READ = 조회 전용 → 버튼은 보이되 disabled, 1batch 고형분량·재고사용·DOE 편집 잠금.
  const authEditable = isSampleAuthEditable(buildRow?.DPJT_AUTH_TYPE);
  // ⭐ 확인 여부 = 좌측 그리드에서 선택한 행의 확인값 (demand 커서 SPEC_CNF_FLAG — 별도 SP 없이 좌측 값을 그대로 쓴다)
  const selectedDemandRow = selectedDemandIndex >= 0 ? demandRows[selectedDemandIndex] : undefined;
  const specConfirmed =
    toText(selectedDemandRow?.[DEMAND_CONFIRM_BINDING]).trim().toUpperCase() === DEMAND_CONFIRM_ON;
  // 편집 = [저장] 가능할 때만 (확인된 행은 취소 후 수정)
  const showSave = !!selectedDemand && hasButton(BTN.SAVE) && !specConfirmed;
  const canSave = showSave && authEditable;
  const showConfirm = !!selectedDemand && hasButton(BTN.CONFIRM) && !specConfirmed;
  const canConfirm = showConfirm && authEditable;
  const showCancel = !!selectedDemand && hasButton(BTN.CANCEL) && specConfirmed;
  const canCancel = showCancel && authEditable;
  const canSaveDoe = !!selected && hasButton(BTN.SAVE_DOE) && authEditable;
  if (demandRows.length > 0 && selectedDemand === null) {
    handleSelectDemand(demandRows[0]);
  }
  const [picUserName, setPicUserName] = useState<string>('');
  const process = processRows.find(row => toText(row.ATTRIBUTE1) === MENU_ID);
  const [picTitle, setPicTitle] = useState<string>('');
  const handleTitle = (title: string) => {
    setPicTitle(title);
  };
  const target = {
    dpjtKey: toText(buildRow?.DPJT_KEY) ?? '',
    dpjtBuildNo: toText(buildRow?.DPJT_BUILD_NO) ?? '',
    dpjtBuildProcess: toText(process?.DPJT_BUILD_PROCESS) ?? '',
    sesDivisionId: toText(buildRow?.DIVISION_ID) ?? '',
  };

  const fetchPicuUsers = async () => {
    setPicUserName('');
    const res = await apiClient.callProc(MENU_ID2010, SHEETS.PIC, 'SEARCH', { ...target });
    if (res.result?.data.length > 0) {
      setPicUserName(res.result?.data[0].PIC_USER_NAME);
    }
  };

  useEffect(() => {
    if (!buildRow) return;
    fetchPicuUsers();
  }, [buildRow]);

  const [picUserOpen, setPicUserOpen] = useState(false);
  const handlePicUserPopup = () => {
    setPicUserOpen(true);
  };
  const picMissAuth = async (missAuth: Map<string, string>) => {
    const ok = await setAlert({
      type: 'confirm',
      content: `${t(MSG.MISS_AUTH_CONFIRM, '_권한이 없는 사용자가 있습니다. 권한을 부여하시겠습니까?')}\n${[...missAuth.values()].join(', ')}`,
    });
    if (!ok) return;
    const result = await callSavePicAuth({
      dpjtKey: toText(buildRow?.DPJT_KEY),
      missAuthUser: [...missAuth.keys()].join('^'),
      dpjtAuthType: SAMPLE_AUTH.WRITE,
    });
    if (!result.ok || result.event === 0) {
      void setAlert({
        type: 'alert',
        content: t(result.messageId ?? MSG.SAVE_FAIL, '_저장에 실패하였습니다.'),
      });
      return;
    } else {
      void setAlert({
        type: 'alert',
        content: t(result.messageId ?? MSG.SAVED, '_성공적으로 저장되었습니다!'),
      });
      fetchPicuUsers();
      return;
    }
  };

  const handlePopupSaved = (res: SaveSampleDemandResult) => {
    void (async () => {
      const missAuth = new Map<string, string>();
      if (res.ok) collectMissAuth(missAuth, res.missAuth, res.missAuthUser);
      if (missAuth.size > 0) {
        await picMissAuth(missAuth);
      } else {
        fetchPicuUsers();
      }
    })();
  };

  // ⭐ 페이지 최상위 = fragment (래퍼 div 금지 — hook #132)
  return (
    <>
      {/* 조회조건(SearchArea) 없는 화면 — Search Area 토글 자체를 숨긴다 */}
      <MainTitle title={title} menuId={MENU_ID} disableSearchArea />
      <div className={styles.content}>
        <SampleStatusTree
          rows={treeRows}
          inProgressOnly={inProgressOnly}
          onToggleProgress={setInProgressOnly}
          onSelectBuild={handleSelectBuild}
          onSelectProject={handleSelectProject}
          selected={selected ?? undefined}
          menuId={MENU_ID}
        />
        <div className={styles.right}>
          <SampleProcessFlow
            rows={processRows}
            menuId={MENU_ID}
            build={selected ?? undefined}
            onTitle={handleTitle}
          />
          <div className={styles.panels}>
            <SampleDemandPanel
              build={buildRow}
              rows={demandRows}
              gridRef={demandGridRef as never}
              staticColumns={staticColumns[COLUMN_SHEET.DEMAND]}
              rate={rate}
              doeFlag={doeFlag}
              onSelectDemand={handleSelectDemand}
              onOpenDoe={handleOpenDoe}
              selectedMgmtNo={selectedDemand?.dpjtMgmtNo}
              onOpenPicUserPopup={handlePicUserPopup}
              picUserName={picUserName}
              picTitle={picTitle}
              canSave={authEditable}
            />
            <div className={styles.qtySection}>
              {/* 상단 고정 — 관리 No. 이동 + [저장][확인] / [취소], 아래 구분선. 그 밑은 스크롤 1개 (2026-09-10 사용자 요청) */}
              <MgmtNoHeader
                mgmtNo={selectedDemand?.dpjtMgmtNo ?? ''}
                prevMgmtNo={toText(prevDemandRow?.DPJT_MGMT_NO).trim()}
                nextMgmtNo={toText(nextDemandRow?.DPJT_MGMT_NO).trim()}
                onMoveMgmtNo={handleMoveMgmtNo}
                hasSpec={!!specRow}
                showSave={showSave}
                canSave={canSave}
                onSave={handleSave}
                showConfirm={showConfirm}
                canConfirm={canConfirm}
                onConfirm={handleConfirm}
                showCancel={showCancel}
                canCancel={canCancel}
                onCancel={handleCancel}
              />
              <div className={styles.scroll}>
                <div className={styles.sectionTitle}>
                  {`3. ${t(LBL.QTY_TITLE, '_샘플별 생산 수량 점검')}`}
                </div>
                <ProdQtyGrid
                  rows={qtyRows}
                  gridRef={qtyGridRef as never}
                  editTrackerRef={qtyTrackerRef}
                  staticColumns={staticColumns[COLUMN_SHEET.QTY]}
                  canEdit={canSave}
                />
                {/* 예상수율 — spec 시트 O_CURSOR_YLD (2026-12-01) */}
                <YieldSummaryGrid rows={yldRows} staticColumns={staticColumns[COLUMN_SHEET.YLD]} />
                <div
                  className={styles.sectionTitle}
                >{`4. ${t(LBL.SPEC_TITLE, '_샘플별 SPEC')}`}</div>
                <SpecConfirmPanel
                  spec={specRow}
                  draft={specDraft}
                  onDraftChange={setSpecDraft}
                  canEdit={canSave}
                  confirmed={specConfirmed}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <DoeSheetPopup
        open={doeOpen}
        onClose={handleCloseDoe}
        rows={doeCells}
        gridId={selected?.dpjtBuildNo ?? ''}
        canEdit={canSaveDoe}
        onSave={handleSaveDoe}
      />
      <PicUserPopup
        menuId={MENU_ID2010}
        open={picUserOpen}
        buildRow={target}
        onClose={() => setPicUserOpen(false)}
        onSaved={handlePopupSaved}
      />
    </>
  );
};
