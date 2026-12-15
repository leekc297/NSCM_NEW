import { CellType, type FlexGrid as FlexGridType } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { FlexGridXlsxConverter } from '@mescius/wijmo.grid.xlsx';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { apiClient } from '@foundation/apis';
import { CELL_CONTROL_TYPE, CRUD_MSG } from '@foundation/constants';
import type { FlexGridColumnConfig, PageProps } from '@foundation/models';
import { type EditTracker, GridAction, GridUtils } from '@foundation/utils';
import { MainTitle } from '@shared/components';
import { useTabBtnPermissions, useTabProcQuery } from '@shared/hooks';
import { Button } from '@shared/lges';
import { FileExceldownloadIcon, FileUploadIcon } from '@shared/lges-icons';
import { useMessageStore, useSessionStore, useUIStore } from '@shared/stores';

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

import { RequestPlantPanel } from './components/RequestPlantPanel';
import { YieldExcelUploadModal } from './components/YieldExcelUploadModal';
import { YieldFileBox } from './components/YieldFileBox';
import { collectYieldCellFills, YieldLossGrid } from './components/YieldLossGrid';
import {
  BTN,
  LBL,
  MENU_ID,
  MSG,
  SHEETS,
  MENU_ID2010,
  YIELD_CHECK_BINDING,
  YIELD_FILE_COLUMN_SHEET,
  YIELD_ITEM_BINDING,
  YIELD_OPERATION_NAME_BINDING,
  YIELD_UOM_BINDING,
  YIELD_VAL_BINDING,
  YIELD_VER_BINDING,
} from './plan-yield.constants';
import type { BuildRow, PlantRow, ProcessRow, TreeRow, YieldRow } from './plan-yield.types';
import styles from './PlanYield.module.scss';
import { usePlanYieldStore } from './usePlanYieldStore';
import {
  callCancelYield,
  callConfirmYield,
  callSaveCnfProdQty,
  callSavePlant,
} from './utils/plan-yield.api';
import {
  formatYieldValue,
  isGroupConfirmed,
  isRequiredYieldRow,
} from './utils/plan-yield.editLock';
import {
  type Cell as UploadCell,
  checkMarkText,
  toUploadColumns,
  type UploadColumn,
  type UploadUpdate,
} from './utils/plan-yield.excel';
import {
  toConfirmYieldPayload,
  toSavePlantPayload,
  toSelectedOperationGroup,
} from './utils/plan-yield.payload';
// grid.columnGroups 의 leaf 설정 객체 (공용 export 가 읽는 같은 객체 — 여기서 바꾼 _ctrlType 이 그대로 보인다)
const columnLeaves = (groups: FlexGridColumnConfig[]): FlexGridColumnConfig[] =>
  groups.flatMap(group => (group.columns?.length ? columnLeaves(group.columns) : [group]));

// SDM2020 계획수율 (샘플 수요 > 샘플제작 요청 > 계획수율 — ROUTE_PATH 'spms-demand/plan-yield').
//   ⭐ 정본 원천 = 계획수율_20260828.xlsx(UI 목업) + 테이블 명세 + 사내 DB PKG_SDM2020 (화면설계서 없음).
//   조회조건(SearchArea) 없음 — 좌측 샘플 현황 Tree(SDM2010 공유)의 빌드 No. 선택이 조회 트리거.
//   tree/process/build 시트는 PKG_SDM2010 의 SP 를 SDM2010 과 그대로 공유한다 (2026-09-08 — DB 메타 sdm2020/sql/07).
//   선택 시 Process/빌드 헤더(build)/요청법인 그리드(plant — 기존 P_SDM2020_GET_PJT_SAMPLE_BUILD 의 plant 커서)를 함께 조회하고,
//   요청법인 패널의 구분(공정 그룹) 선택이 [2. 수율/Loss 계획 점검] 그리드 조회를 확정한다 —
//   우측 그리드는 그 구분에 속한 전 공정의 행을 함께 보여준다.
//   저장(요청법인 — P_SDM2020_SAVE_PJT_SAMPLE_BUILD 요청법인 모드)·확정(수율 — 초안 PKG_SDM2020_YIELD) =
//   '^' 벌크 1건 call-proc (CODE '0'+EVENT 판정, EVENT 0 = 성공 토스트 금지).
export const PlanYield = ({ tabId, title }: PageProps<MENU_ID>) => {
  const { t } = useTranslation();

  const plantGridRef = useRef<FlexGridType<PlantRow>>(null);
  const plantTrackerRef = useRef<EditTracker>(undefined);
  const yieldGridRef = useRef<FlexGridType<YieldRow>>(null);
  const yieldFilterRef = useRef<FlexGridFilter>(undefined);
  const yieldTrackerRef = useRef<EditTracker>(undefined);

  const setAlert = useMessageStore.getState().setAlert;
  const setToast = useMessageStore.getState().setToast;
  const confirmMsg = useCallback(
    (msgId: string, fallback: string) => setAlert({ type: 'confirm', content: t(msgId, fallback) }),
    [setAlert, t]
  );
  const alertMsg = (msgId: string, fallback: string) => {
    void setAlert({ type: 'alert', content: t(msgId, fallback) });
  };

  // Store selector — 개별 selector 로만 구독 (객체 통째 destructuring 금지 규칙)
  const filters = usePlanYieldStore(s => s.filters);
  const selected = usePlanYieldStore(s => s.selected);
  const selectedOperation = usePlanYieldStore(s => s.selectedOperation);
  const inProgressOnly = usePlanYieldStore(s => s.inProgressOnly);
  const staticColumns = usePlanYieldStore(s => s.staticColumns);
  const setTreeFilter = usePlanYieldStore(s => s.setTreeFilter);
  const selectBuild = usePlanYieldStore(s => s.selectBuild);
  const clearBuild = usePlanYieldStore(s => s.clearBuild);
  const selectOperation = usePlanYieldStore(s => s.selectOperation);
  const refreshSelected = usePlanYieldStore(s => s.refreshSelected);
  const refreshYield = usePlanYieldStore(s => s.refreshYield);
  const setInProgressOnly = usePlanYieldStore(s => s.setInProgressOnly);
  const fetchStaticColumns = usePlanYieldStore(s => s.fetchStaticColumns);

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
  const { data: buildData } = useTabProcQuery<MENU_ID, SHEETS.BUILD>({
    menuId: MENU_ID,
    sheetName: SHEETS.BUILD,
    tabId,
    filters: filters[SHEETS.BUILD],
    enabled: !!filters[SHEETS.BUILD],
  });
  // 요청법인 그리드 — plant 시트 SEARCH = 기존 P_SDM2020_GET_PJT_SAMPLE_BUILD 재사용, 커서 'plant' 만 소비 (헤더 커서 'data' 는
  //   PKG_SDM2010 build 시트가 맡는다 — 2026-09-08, PKG_SDM2020 무수정). 필터는 build 와 동일 키
  const { data: plantData } = useTabProcQuery<MENU_ID, SHEETS.PLANT>({
    menuId: MENU_ID,
    sheetName: SHEETS.PLANT,
    tabId,
    filters: filters[SHEETS.PLANT],
    enabled: !!filters[SHEETS.PLANT],
  });
  const { data: yieldData } = useTabProcQuery<MENU_ID, SHEETS.YIELD>({
    menuId: MENU_ID,
    sheetName: SHEETS.YIELD,
    tabId,
    filters: filters[SHEETS.YIELD],
    enabled: !!filters[SHEETS.YIELD],
  });
  const treeRows = useMemo<TreeRow[]>(() => treeData?.data ?? [], [treeData]);
  const processRows = useMemo<ProcessRow[]>(() => processData?.data ?? [], [processData]);
  const buildRow: BuildRow | undefined = buildData?.data?.[0];
  // ⭐ 요청법인 행 — plant 시트 SP(P_SDM2020_GET_PJT_SAMPLE_BUILD)는 커서 2본(헤더 'data' + 목록 'plant')을 내리는데,
  //   BE 응답에 'plant' 키가 오지 않는 환경이 있다(2026-09-08 실측 — 목록이 'data' 로 온다). 키 이름 대신 **행 모양**으로
  //   고른다: OPERATION_GROUP 을 가진 배열이 요청법인 목록이다. 헤더 단건(빌드 정보)은 이 컬럼이 없어 걸러진다.
  const plantRows = useMemo<PlantRow[]>(() => {
    const isPlantList = (rows: unknown): rows is PlantRow[] =>
      Array.isArray(rows) && rows.length > 0 && 'OPERATION_GROUP' in (rows[0] as object);
    const candidates = [plantData?.plant, plantData?.data];
    return candidates.find(isPlantList) ?? [];
  }, [plantData]);
  const yieldRows = useMemo<YieldRow[]>(() => yieldData?.data ?? [], [yieldData]);

  // 재조회 = EditTracker clear (서버 커서가 새 단일 원천)
  useEffect(() => {
    if (!plantData) return;
    plantTrackerRef.current?.clearChanges();
  }, [plantData]);
  useEffect(() => {
    if (!yieldData) return;
    yieldTrackerRef.current?.clearChanges();
  }, [yieldData]);

  // mount 시 admin 메타 fetch + Tree 조회 (조회 버튼이 없는 화면 — 진입 즉시)
  useEffect(() => {
    void fetchStaticColumns([SHEETS.PLANT, SHEETS.YIELD, YIELD_FILE_COLUMN_SHEET]);
    setTreeFilter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabId]);

  // 저장/확정 성공 직후 변경 표시 정리 — 전 행 replace-set 이라 성공하면 pending 이 없다. 재조회 응답이 오기 전까지
  //   EditTracker 원본·CRUD_TYPE 'M' 이 남아 있으면 그 사이 재바인딩으로 오는 selectionChanged 가 pending 팝업을 띄운다
  const clearGridChanges = (
    grid: { collectionView?: { sourceCollection?: unknown } | null } | null,
    tracker: EditTracker | undefined
  ) => {
    tracker?.clearChanges();
    const rows = grid?.collectionView?.sourceCollection as WijmoRowItem[] | undefined;
    rows?.forEach(row => {
      if (row.CRUD_TYPE) row.CRUD_TYPE = undefined;
    });
  };

  // 수정 pending — 요청법인/수율 양 그리드 (EditTracker 원본 + CRUD_TYPE 행 스캔)
  const hasPendingChanges = () =>
    (plantTrackerRef.current?.getOriginalValues()?.size ?? 0) > 0 ||
    GridUtils.isDirty(plantGridRef.current) ||
    (yieldTrackerRef.current?.getOriginalValues()?.size ?? 0) > 0 ||
    GridUtils.isDirty(yieldGridRef.current);

  const confirmPending = async () =>
    !hasPendingChanges() ||
    confirmMsg(MSG.PENDING_SEARCH_CONFIRM, '_수정 중인 내용이 있습니다. 조회하시겠습니까?');

  // ===== Tree 빌드 No. 선택 — process/build 필터 확정 (요청법인 그리드 = build 2번째 커서) =====
  const handleSelectBuild = (next: SelectedBuild) => {
    if (selected?.dpjtCode === next.dpjtCode && selected?.dpjtBuildNo === next.dpjtBuildNo) return;
    void (async () => {
      if (!(await confirmPending())) return;
      plantTrackerRef.current?.clearChanges();
      yieldTrackerRef.current?.clearChanges();
      selectBuild(next);
    })();
  };

  // ===== Tree 프로젝트 노드 클릭 — 선택 해제 = 우측 전부 Clear (초기 상태) =====
  const handleSelectProject = () => {
    if (!selected) return;
    void (async () => {
      if (!(await confirmPending())) return;
      plantTrackerRef.current?.clearChanges();
      yieldTrackerRef.current?.clearChanges();
      clearBuild();
    })();
  };

  // ⭐ 다른 단계 화면의 ProcessFlow 클릭으로 인계된 빌드 — 이 화면 앞으로 온 것만 1회 소비해 바로 선택.
  //   MDI keep-alive 라 마운트 시점이 아니라 store 변경마다 본다 (이미 열린 탭으로 돌아오는 경우 포함).
  const pendingBuild = usePendingBuildStore(s => s.pending);
  const pendingMountSeq = usePendingBuildMountSeq();
  useEffect(() => {
    const build = takePendingBuild(MENU_ID, pendingMountSeq);
    if (build) handleSelectBuild(build);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingBuild]);

  // ===== 요청법인 패널 행 선택 → 그 행의 구분(공정 그룹)으로 수율 그리드 조회 =====
  //   같은 구분 안의 다른 공정 행을 눌러도 조회 키가 같아 재조회하지 않는다.
  const handleSelectPlantRow = (row: PlantRow | undefined) => {
    const next = toSelectedOperationGroup(row);
    if (!next) return;
    if (
      selectedOperation?.operationGroup === next.operationGroup &&
      selectedOperation?.mgmtType === next.mgmtType
    ) {
      return;
    }
    void (async () => {
      const yieldPending =
        (yieldTrackerRef.current?.getOriginalValues()?.size ?? 0) > 0 ||
        GridUtils.isDirty(yieldGridRef.current);
      if (yieldPending) {
        const ok = await confirmMsg(
          MSG.PENDING_SEARCH_CONFIRM,
          '_수정 중인 내용이 있습니다. 조회하시겠습니까?'
        );
        if (!ok) return;
        yieldTrackerRef.current?.clearChanges();
      }
      selectOperation(next);
    })();
  };

  // ===== [1. 샘플 요청 법인] 저장 — 전 행 replace-set '^' 벌크 1건 (SAVEPLANT → SAVE_PJT_SAMPLE_BUILD) =====
  const handleSavePlant = () => {
    if (!selected) return;
    const dirty =
      (plantTrackerRef.current?.getOriginalValues()?.size ?? 0) > 0 ||
      GridUtils.isDirty(plantGridRef.current);
    if (!dirty) {
      alertMsg(MSG.NO_CHANGES, '_수정한 내용이 없습니다.');
      return;
    }
    const rows = (plantGridRef.current?.collectionView?.sourceCollection ??
      plantRows) as unknown as PlantRow[];
    const payload = toSavePlantPayload(rows, { ...selected, sesDivisionId });
    if (!payload) {
      alertMsg(MSG.NO_CHANGES, '_수정한 내용이 없습니다.');
      return;
    }
    void (async () => {
      if (!(await confirmMsg(MSG.SAVE_CONFIRM, '_저장 하시겠습니까?'))) return;
      const result = await callSavePlant(payload);
      if (!result.ok) {
        void setAlert({
          type: 'alert',
          content: result.message || t(MSG.SAVE_FAIL, '_저장에 실패하였습니다.'),
        });
        return;
      }
      if (result.event === 0) {
        // EVENT 0 — 처리된 건 없음 (허위성공 방지: 성공 토스트 금지)
        alertMsg(MSG.NO_CHANGES, '_수정한 내용이 없습니다.');
        return;
      }
      setToast({ type: 'success', message: t(MSG.SAVED, '_성공적으로 저장되었습니다!') });
      clearGridChanges(plantGridRef.current, plantTrackerRef.current);
      refreshSelected(); // 패널 + Process(계획수율 진행) 재조회 — 공정 선택 유지 시 수율도 함께
    })();
  };

  // ===== [2. 수율/Loss 계획 점검] 확정 — 조건행 전수 '^' 벌크 1건 (CONFIRM) =====
  const handleConfirmYield = () => {
    if (!selected) return;
    if (!selectedOperation) {
      alertMsg(MSG.NO_SELECTION, '_선택한 항목이 없습니다.');
      return;
    }
    const rows = (yieldGridRef.current?.collectionView?.sourceCollection ??
      yieldRows) as unknown as YieldRow[];
    const payload = toConfirmYieldPayload(rows, selectedOperation, { ...selected, sesDivisionId });
    if (!payload) {
      alertMsg(MSG.NO_SELECTION, '_선택한 항목이 없습니다.');
      return;
    }
    // ⭐ 필수값 (2026-10-30 수율 양식) — 버전(그리드 전체 1값) + 양품[%] 행 Yield. 빈 칸으로 커서를 옮기고 막는다
    const grid = yieldGridRef.current;
    const requiredAlert = (binding: string, row: YieldRow | undefined, label: string) => {
      const column = grid?.getColumn(binding);
      const rowIndex = grid?.rows.findIndex(r => r.dataItem === row) ?? -1;
      if (grid && column && rowIndex >= 0) grid.select(rowIndex, column.index);
      void setAlert({
        type: 'alert',
        content: t(CRUD_MSG.REQUIRED_FIELD.id, CRUD_MSG.REQUIRED_FIELD.fallback).replace(
          '{0}',
          `[${label || toText(column?.header) || binding}]`
        ),
      });
    };
    if (!payload.yieldVer) {
      requiredAlert(YIELD_VER_BINDING, rows[0], '');
      return;
    }
    const missingYield = rows.find(
      row =>
        isRequiredYieldRow(row as unknown as Record<string, unknown>) &&
        toText(row[YIELD_VAL_BINDING]).trim() === ''
    );
    if (missingYield) {
      const yieldHeader = toText(grid?.getColumn(YIELD_VAL_BINDING)?.header) || YIELD_VAL_BINDING;
      requiredAlert(
        YIELD_VAL_BINDING,
        missingYield,
        `${toText(missingYield[YIELD_OPERATION_NAME_BINDING])} ${toText(missingYield[YIELD_ITEM_BINDING])}${toText(missingYield[YIELD_UOM_BINDING])} ${yieldHeader}`
      );
      return;
    }
    void (async () => {
      if (!(await confirmMsg(MSG.CONFIRM_CONFIRM, '_계획수율을 확정하시겠습니까?'))) return;
      const result = await callConfirmYield(payload);
      if (!result.ok || result.event === 0) {
        void setAlert({
          type: 'alert',
          content:
            (!result.ok && result.message) ||
            t(MSG.CONFIRM_FAIL, '_계획수율 확정에 실패하였습니다.'),
        });
        return;
      }
      // 확정 뒤 생산량 생성 — PKG_SDM2030.P_SDM2030_SAVE_CNF_PROD_QTY (빌드 단위 스칼라).
      //   수율 확정은 이미 SP 내부 COMMIT — 여기서 실패해도 그리드는 정리하고 재조회한다.
      const qty = await callSaveCnfProdQty({
        dpjtKey: toText(buildRow?.DPJT_KEY),
        dpjtBuildNo: selected.dpjtBuildNo,
        sesDivisionId,
      });
      if (!qty.ok) {
        void setAlert({
          type: 'alert',
          content: qty.message || t(MSG.CONFIRM_FAIL, '_계획수율 확정에 실패하였습니다.'),
        });
      } else {
        setToast({ type: 'success', message: t(MSG.CONFIRM_DONE, '_계획수율이 확정되었습니다.') });
      }
      clearGridChanges(yieldGridRef.current, yieldTrackerRef.current);
      refreshYield();
      refreshSelected(); // Process 단계(PLAN_YIELD) 갱신 반영 — 요청법인 패널은 선택 구분을 유지한 채 재바인딩
    })();
  };

  // ===== [2. 수율/Loss 계획 점검] 확정 취소 — 선택 구분 스칼라 1건 (CANCEL → P_SDM2020_CANCEL_PJT_YIELD) =====
  //   SP 가 MST 확인을 UNCHECKED 로 되돌리고 PLAN_YIELD 진행을 재계산 → refreshSelected 로 Process·요청법인(잠금 해제)·수율 재조회
  const handleCancelYield = () => {
    if (!selected || !selectedOperation) return;
    void (async () => {
      if (!(await confirmMsg(MSG.CANCEL_CONFIRM, '_계획수율 확정을 취소하시겠습니까?'))) return;
      const result = await callCancelYield({
        dpjtKey: toText(buildRow?.DPJT_KEY),
        dpjtBuildNo: selected.dpjtBuildNo,
        operationGroup: selectedOperation.operationGroup,
        mgmtType: selectedOperation.mgmtType,
        sesDivisionId,
      });
      if (!result.ok || result.event === 0) {
        void setAlert({
          type: 'alert',
          content:
            (!result.ok && result.message) ||
            t(MSG.CANCEL_FAIL, '_계획수율 확정 취소에 실패하였습니다.'),
        });
        return;
      }
      setToast({
        type: 'success',
        message: t(MSG.CANCEL_DONE, '_계획수율 확정이 취소되었습니다.'),
      });
      refreshSelected();
    })();
  };

  // ⭐ 빌드 권한 (build 커서 DPJT_AUTH_TYPE — lib/sampleAuth, 2026-09-10 사용자 확정):
  //   ADMIN/WRITE = 전부 가능 / READ = 조회 전용 → 좌측 저장 버튼은 보이되 disabled, 우측 확정·Excel Upload 는 숨김,
  //   Excel Download 는 항상 표시, 양 그리드 편집 잠금.
  const authEditable = isSampleAuthEditable(buildRow?.DPJT_AUTH_TYPE);
  const showPlantSave = !!selected && hasButton(BTN.SAVE_PLANT);
  const canSavePlant = showPlantSave && authEditable;
  // ⭐ 확정 잠금 (2026-10-15) — 선택 구분이 확정(요청법인 확인 CHECKED)이면 우측 그리드 편집·확정·Excel Upload 를 막고
  //   [취소]만 보인다. 좌측 그리드의 해당 구분 행 잠금은 RequestPlantPanel 이 같은 판정(editLock)으로 한다.
  const yieldConfirmed = isGroupConfirmed(
    plantRows as unknown as Record<string, unknown>[],
    selectedOperation
  );
  const canConfirm = !!selected && hasButton(BTN.CONFIRM) && authEditable && !yieldConfirmed;
  const canCancel = !!selected && hasButton(BTN.CANCEL) && authEditable && yieldConfirmed;

  // ⭐ 우측 그리드 버튼(확정·Excel)은 화면이 직접 그린다 — 좌측 패널의 저장 버튼과 같은 구조(제목행 / 버튼행).
  //   이전엔 공용 SubTitle 툴바에 실었는데, 툴바가 제목 옆 한 줄에 붙어 배율에 따라 가로 스크롤 뒤로 밀리고
  //   좌측 저장 버튼과 높이도 어긋났다 (2026-09-08). 공통 툴바 단축키(F3/F4 등)는 이 화면에서 전부 꺼져 있어
  //   잃는 기능 없음. Excel 은 SubTitle 과 같은 GridAction.excelDownload.
  const setProgress = useUIStore.getState().setProgress;

  // ===== Excel Upload (2026-09-08) — 그리드와 같은 포맷의 파일을 올리면 편집 가능 컬럼(선택/Delta (조정)/비고)에 값만
  //   채운다. 저장 아님 — 사용자가 확인 후 [확정]. 컬럼·행은 그리드 현재 상태(보이는 컬럼·필터된 행 순서 = Excel Download 와
  //   동일)에서 읽고, 반영은 EditTracker.storeChange 경유(변경 표시·pending 가드·discard 복원 정상). =====
  const [uploadOpen, setUploadOpen] = useState(false);
  const yieldColumnMeta = staticColumns[SHEETS.YIELD];
  const getUploadColumns = useCallback((): UploadColumn[] => {
    const grid = yieldGridRef.current;
    if (!grid) return [];
    const meta = new Map((yieldColumnMeta ?? []).map(c => [c.colNm, c]));
    const columns: { binding: string; header: string; ctrlType?: string; inputTpCd?: string }[] =
      [];
    for (let i = 0; i < grid.columns.length; i++) {
      const column = grid.columns[i];
      if (!column.visible || !column.binding) continue;
      const m = meta.get(column.binding);
      columns.push({
        binding: column.binding,
        header: toText(column.header),
        ctrlType: m?.cellCtrlObjTpCd as unknown as string | undefined,
        inputTpCd: m?.inputTpCd as unknown as string | undefined,
      });
    }
    return toUploadColumns(columns);
  }, [yieldColumnMeta]);
  const getUploadRows = useCallback(
    (): UploadCell[] =>
      (yieldGridRef.current?.collectionView?.items ?? yieldRows) as unknown as UploadCell[],
    [yieldRows]
  );

  const handleExcelDownload = () => {
    const grid = yieldGridRef.current;
    if (!grid) return;
    // ⭐ 선택 컬럼은 파일에 Y/N 으로 내보낸다 (2026-09-08 사용자 요구 — 업로드가 CHECKED/UNCHECKED 로 되돌린다:
    //   utils/plan-yield.excel parseCheckMark). GridAction.excelDownload 는 셀 원시값을 쓰고 워크북 변환
    //   (FlexGridXlsxConverter.save)을 호출 안에서 동기로 끝내므로, 행 값을 잠시 Y/N 으로 바꿨다가 호출 직후
    //   원복하면 파일만 Y/N 이 된다 (그리드 값·EditTracker 는 그대로 — invalidate 로 재렌더).
    // ⭐ FPNumber(Delta) 컬럼은 화면 표기대로 내보낸다 (2026-10-08 사용자 요구 — 0.95 아닌 '95.0%'). 같은 방식으로
    //   값을 잠시 formatYieldValue 표기로 바꾸고, leaf 의 _ctrlType 을 잠시 비워 공용 export 의 isNumber 강제를 끈다
    //   (lib/grid excelDownloadWithDisplayDates 날짜 보정과 같은 처방). 업로드는 표기를 되읽는다 (plan-yield.excel).
    // ⭐ 셀 배경색도 화면 그대로 내보낸다 (2026-10-12 사용자 요구 — 색상 Position 구간색 + 편집 Yellow).
    //   공용 export 는 fill 을 일부러 안 쓴다(BACKCOLOR 제외 — 전체 화면 공통) → 이 호출 동안만 변환기
    //   FlexGridXlsxConverter.save 를 감싸 공용 formatItem 뒤에 fill 을 덧붙이고 호출 직후 원복한다.
    //   색은 값 치환 전에 뜬다 — 선택이 Y/N 으로 바뀐 뒤엔 체크 칸 Yellow 판정이 깨진다.
    const fills = collectYieldCellFills(grid, yieldColumnMeta, canConfirm);
    const numberLeaves = columnLeaves((grid.columnGroups ?? []) as FlexGridColumnConfig[]).filter(
      leaf => !!leaf.binding && leaf._ctrlType === CELL_CONTROL_TYPE.NUMBER
    );
    const numberBindings = numberLeaves.map(leaf => leaf.binding as string);
    const bindings = [YIELD_CHECK_BINDING, ...numberBindings];
    const rows = getUploadRows();
    const saved = rows.map(row => bindings.map(binding => row[binding]));
    rows.forEach(row => {
      row[YIELD_CHECK_BINDING] = checkMarkText(row[YIELD_CHECK_BINDING]);
      numberBindings.forEach(binding => {
        row[binding] = formatYieldValue(row[binding], row[YIELD_UOM_BINDING]);
      });
    });
    numberLeaves.forEach(leaf => {
      leaf._ctrlType = undefined;
    });
    // eslint-disable-next-line @typescript-eslint/unbound-method -- 원복용 원본 참조 (호출은 call 로 this 지정)
    const originalSave = FlexGridXlsxConverter.save;
    FlexGridXlsxConverter.save = (target, options, fileName, batchSize) =>
      originalSave.call(
        FlexGridXlsxConverter,
        target,
        {
          ...options,
          formatItem: args => {
            options?.formatItem?.(args);
            if (args.panel.cellType !== CellType.Cell) return;
            const color = fills
              .get(args.panel.rows[args.row]?.dataItem)
              ?.get(args.panel.columns[args.col]?.binding ?? '');
            if (color) args.xlsxCell.style = { ...args.xlsxCell.style, fill: { color } };
          },
        },
        fileName,
        batchSize
      );
    try {
      void GridAction.excelDownload(grid as never, 'PlanYield', setProgress);
    } finally {
      FlexGridXlsxConverter.save = originalSave;
      numberLeaves.forEach(leaf => {
        leaf._ctrlType = CELL_CONTROL_TYPE.NUMBER;
      });
      rows.forEach((row, i) => {
        bindings.forEach((binding, j) => {
          row[binding] = saved[i][j];
        });
      });
      grid.invalidate();
    }
  };

  const applyUploadUpdates = useCallback((updates: UploadUpdate[]): number => {
    const tracker = yieldTrackerRef.current;
    for (const update of updates) {
      tracker?.storeChange(
        update.row as never,
        update.binding,
        update.row[update.binding] as never,
        update.value as never
      );
      update.row[update.binding] = update.value;
    }
    yieldGridRef.current?.invalidate();
    return updates.length;
  }, []);

  const yieldTitle = `2. ${t(LBL.YIELD_TITLE, '_수율/Loss 계획 점검')}`;
  // 첨부 단위 = 빌드 No. + 선택 구분(공정 그룹) — SP 가 ATCH_FILE_KDN_CD '{빌드}_{구분}_YIELD' 로 저장·조회
  const yieldFileKey = useMemo(
    () =>
      selected && selectedOperation
        ? { dpjtBuildNo: selected.dpjtBuildNo, operationGroup: selectedOperation.operationGroup }
        : null,
    [selected, selectedOperation]
  );
  const [picUserName, setPicUserName] = useState<string>('');
  const [picTitle, setPicTitle] = useState<string>('');
  const handleTitle = (title: string) => {
    setPicTitle(title);
  };
  const process = processRows.find(row => toText(row.ATTRIBUTE1) === MENU_ID);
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
            <RequestPlantPanel
              build={buildRow}
              rows={plantRows}
              gridRef={plantGridRef as never}
              editTrackerRef={plantTrackerRef}
              staticColumns={staticColumns[SHEETS.PLANT]}
              divisionId={buildRow?.DIVISION_ID ?? sesDivisionId}
              showSave={showPlantSave}
              canSave={canSavePlant}
              onSave={handleSavePlant}
              onSelectRow={handleSelectPlantRow}
              selectedGroup={selectedOperation}
              onOpenPicUserPopup={handlePicUserPopup}
              picUserName={picUserName}
              picTitle={picTitle}
            />
            <div className={styles.yieldSection}>
              {/* ⭐ 헤더 2행 = 제목행 / 버튼행 — 좌측 패널 RequestPlantPanel .header(제목 / 저장)와 같은 구조·높이.
                  버튼은 화면이 직접 그린다 (공용 SubTitle 툴바 미사용 — 배율에 따라 가로 스크롤 뒤로 밀리던 사고). */}
              <div className={styles.yieldHeader}>
                <div className={styles.yieldTitle}>{yieldTitle}</div>
                <div className={styles.yieldActions}>
                  {/* 확정·Excel Upload — 선택 + 버튼권한 + 빌드 권한 ADMIN/WRITE 일 때만 (READ 는 숨김, 2026-09-10) */}
                  {canConfirm && (
                    <Button size='small' appearance='contained' onClick={handleConfirmYield}>
                      {t(LBL.CONFIRM, '_확정')}
                    </Button>
                  )}
                  {/* 확정 취소 — 선택 구분이 확정 상태일 때만 (확정·Excel Upload 대신) */}
                  {canCancel && (
                    <Button size='small' appearance='contained' onClick={handleCancelYield}>
                      {t(LBL.CANCEL, '_취소')}
                    </Button>
                  )}
                  {/* Excel 버튼은 공통 SubTitle 툴바와 같은 모양 — appearance outlined + priority normal (기본 primary 는 청록) */}
                  {canConfirm && (
                    <Button
                      size='small'
                      appearance='outlined'
                      priority='normal'
                      onClick={() => setUploadOpen(true)}
                      iconComponent={<FileUploadIcon />}
                    >
                      {t(LBL.EXCEL_UPLOAD, '_Excel Upload')}
                    </Button>
                  )}
                  {/* Excel Download — 권한 무관 항상 표시 */}
                  <Button
                    size='small'
                    appearance='outlined'
                    priority='normal'
                    onClick={handleExcelDownload}
                    iconComponent={<FileExceldownloadIcon />}
                  />
                </div>
              </div>
              <div className={styles.yieldGrid}>
                <YieldLossGrid
                  rows={yieldRows}
                  gridRef={yieldGridRef as never}
                  gridFilterRef={yieldFilterRef}
                  editTrackerRef={yieldTrackerRef}
                  staticColumns={staticColumns[SHEETS.YIELD]}
                  canEdit={canConfirm}
                />
              </div>
              {/* 하단 첨부파일 (2026-10-30 수율 양식) — 결재 화면 첨부와 같은 박스, 단위 = 빌드 No. + 선택 구분.
                  추가·삭제는 확정 버튼과 같은 조건(확정 전 + 빌드 쓰기 권한), 다운로드는 항상 */}
              <div className={styles.yieldFile}>
                <div className={styles.yieldFileLabel}>{t(LBL.ATTACH_FILE, '_첨부파일')}</div>
                <div className={styles.yieldFileBody}>
                  <YieldFileBox
                    fileKey={yieldFileKey}
                    editing={canConfirm}
                    staticColumns={staticColumns[YIELD_FILE_COLUMN_SHEET]}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <YieldExcelUploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        getColumns={getUploadColumns}
        getRows={getUploadRows}
        onApply={applyUploadUpdates}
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
