import type { FlexGrid as FlexGridType } from '@mescius/wijmo.grid';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { apiClient } from '@foundation/apis';
import type { PageProps } from '@foundation/models';
import { type EditTracker, GridUtils } from '@foundation/utils';
import { MainTitle } from '@shared/components';
import { useTabBtnPermissions, useTabProcQuery } from '@shared/hooks';
import { Button } from '@shared/lges';
import { FileExceldownloadIcon } from '@shared/lges-icons';
import { useMessageStore, useSessionStore } from '@shared/stores';

import { PicUserPopup } from '../../components/sample-approval';
import { SampleProcessFlow } from '../../components/sample-process-flow';
import { SampleStatusTree, type SelectedBuild } from '../../components/sample-status-tree';
import { toText } from '../../lib/call-proc';
import { excelDownloadWithDisplayDates } from '../../lib/grid';
import {
  takePendingBuild,
  usePendingBuildMountSeq,
  usePendingBuildStore,
} from '../../lib/pendingBuild';
import { isSampleAuthEditable } from '../../lib/sampleAuth';
import { SAMPLE_AUTH } from '../../lib/sampleAuth';
import { YieldSummaryGrid } from '../confirm-spec/components/YieldSummaryGrid';
import type { YldRow } from '../confirm-spec/confirm-spec.types';
import {
  callSavePicAuth,
  collectMissAuth,
  type SaveSampleDemandResult,
} from '../production-request/utils/production-request.api';

import { ProdQtyGrid } from './components/ProdQtyGrid';
import { SampleDemandPanel } from './components/SampleDemandPanel';
import { BTN, COLUMN_SHEET, LBL, MENU_ID, MENU_ID2010, MSG, SHEETS } from './confirm-qty.constants';
import type {
  BuildRow,
  DemandRow,
  ProcessRow,
  QtyRow,
  RateRow,
  TreeRow,
} from './confirm-qty.types';
import styles from './ConfirmQty.module.scss';
import { useConfirmQtyStore } from './useConfirmQtyStore';
import { callCancelQty, callConfirmQty } from './utils/confirm-qty.api';
import { syncEolLines, toConfirmQtyPayload } from './utils/confirm-qty.payload';
// SDM2040 Confirm Prod. Qty. (샘플 수요 > 샘플제작 요청 > 생산 총량 확정 — ROUTE_PATH 'spms-demand/confirm-qty').
//   ⭐ 정본 원천 = sdm2040/SDM2040_ConfirmQty_화면설계서_20260915.xlsx + 사내 DB sdm2040/SDM2040_PKG.txt.
//   조회조건(SearchArea) 없음 — 좌측 샘플 현황 Tree(SDM2010 공유)의 빌드 No. 선택이 조회 트리거.
//   좌측 = Tree(공용) / 상단 = ProcessFlow(공용) / 좌 패널 = 빌드 헤더(공용 SampleBuildHeader) + 요청 리스트 + 진척률
//   우측 = [2. 빌드 생산 총량 확정] "* 빌드 No." + [확정]/[취소] 헤더(고정) + 빌드 단위 생산량 그리드(라인·생산일 편집).
//   ⭐ [확정] = P_SDM2040_CNFM_TOTAL_PROD_QTY 1회 — 변경된 라인·생산일 행 MERGE + 빌드 QTY_CNF_FLAG='Y'
//      (설계서 저장(확인) 행 한 SP). 변경행이 없어도 확정만 할 수 있다 (payload 공백 센티널 — utils/confirm-qty.payload).
//   ⭐ [취소] = P_SDM2040_CANCEL_CNFM_QTY — 확정 해제.
export const ConfirmQty = ({ tabId, title }: PageProps<MENU_ID>) => {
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
  const filters = useConfirmQtyStore(s => s.filters);
  const selected = useConfirmQtyStore(s => s.selected);
  const qtyKey = useConfirmQtyStore(s => s.qtyKey);
  const inProgressOnly = useConfirmQtyStore(s => s.inProgressOnly);
  const staticColumns = useConfirmQtyStore(s => s.staticColumns);
  const setTreeFilter = useConfirmQtyStore(s => s.setTreeFilter);
  const selectBuild = useConfirmQtyStore(s => s.selectBuild);
  const clearBuild = useConfirmQtyStore(s => s.clearBuild);
  const setQtyKey = useConfirmQtyStore(s => s.setQtyKey);
  const refreshSelected = useConfirmQtyStore(s => s.refreshSelected);
  const setInProgressOnly = useConfirmQtyStore(s => s.setInProgressOnly);
  const fetchStaticColumns = useConfirmQtyStore(s => s.fetchStaticColumns);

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
  // 빌드 헤더 — PKG_SDM2010.P_SDM2010_GET_PJT_SAMPLE_BUILD (SDM2010/2020/2030 과 같은 SP). DPJT_KEY·권한 원천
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
  const { data: qtyData } = useTabProcQuery<MENU_ID, SHEETS.QTY>({
    menuId: MENU_ID,
    sheetName: SHEETS.QTY,
    tabId,
    filters: filters[SHEETS.QTY],
    enabled: !!filters[SHEETS.QTY],
  });

  const treeRows = useMemo<TreeRow[]>(() => treeData?.data ?? [], [treeData]);
  const processRows = useMemo<ProcessRow[]>(() => processData?.data ?? [], [processData]);
  const buildRow: BuildRow | undefined = buildData?.data?.[0];
  const demandRows = useMemo<DemandRow[]>(() => demandData?.down ?? [], [demandData]);
  const rateRow: RateRow | undefined = demandData?.rate?.[0];
  const rate = Number(toText(rateRow?.SPEC_CONFIRM_RATE));
  const qtyRows = useMemo<QtyRow[]>(() => qtyData?.data ?? [], [qtyData]);
  const yldRows = useMemo<YldRow[]>(() => qtyData?.yld ?? [], [qtyData]);
  //const setProgress = useUIStore.getState().setProgress;
  // 재조회 = EditTracker clear (서버 커서가 새 단일 원천)
  useEffect(() => {
    if (!qtyData) return;
    qtyTrackerRef.current?.clearChanges();
  }, [qtyData]);

  // mount 시 admin 메타 fetch + Tree 조회 (조회 버튼이 없는 화면 — 진입 즉시)
  useEffect(() => {
    void fetchStaticColumns([COLUMN_SHEET.DEMAND, COLUMN_SHEET.QTY, COLUMN_SHEET.YLD]);
    setTreeFilter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabId]);

  // ⭐ 우측 [2.] 조회 키 = build 커서의 DPJT_KEY (Tree 선택엔 DPJT_KEY 가 없다). 이전 빌드의 캐시 행이 잠깐 남는
  //   경우를 막으려고 커서의 DPJT_BUILD_NO 가 현재 선택과 같을 때만 확정한다.
  useEffect(() => {
    if (!selected || !buildRow) return;
    const dpjtKey = toText(buildRow.DPJT_KEY).trim();
    if (!dpjtKey || toText(buildRow.DPJT_BUILD_NO).trim() !== selected.dpjtBuildNo) return;
    setQtyKey({ dpjtKey, dpjtBuildNo: selected.dpjtBuildNo });
  }, [buildRow, selected, setQtyKey]);

  // 수정 pending — 생산량 그리드 (EditTracker 원본 + CRUD_TYPE 행 스캔)
  const hasPendingChanges = () =>
    (qtyTrackerRef.current?.getOriginalValues()?.size ?? 0) > 0 ||
    GridUtils.isDirty(qtyGridRef.current);

  const confirmPending = async () =>
    !hasPendingChanges() ||
    confirmMsg(MSG.PENDING_SEARCH_CONFIRM, '_수정 중인 내용이 있습니다. 조회하시겠습니까?');

  // ===== Tree 빌드 No. 선택 — process/build/demand 필터 확정 (qty 는 build 커서 도착 후) =====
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

  // 처리 결과 공통 — 실패 alert / EVENT 0 = 처리된 건 없음 (허위성공 방지) / 성공 toast + 재조회
  const applyResult = (result: { ok: boolean; message?: string; event: number }): void => {
    if (!result.ok) {
      void setAlert({
        type: 'alert',
        content: result.message || t(MSG.SAVE_FAIL, '_저장에 실패하였습니다.'),
      });
      return;
    }
    if (result.event === 0) {
      alertMsg(MSG.NO_CHANGES, '_수정한 내용이 없습니다.');
      return;
    }
    setToast({ type: 'success', message: t(MSG.SAVED, '_성공적으로 저장되었습니다!') });
    qtyTrackerRef.current?.clearChanges();
    refreshSelected(); // 좌측 확인 표시·진척률·Process 단계·우측 생산량까지 함께 갱신
  };

  // ===== [확정] — 변경된 라인·생산일 저장 + 빌드 생산 총량 확정 (SP 1본) =====
  const handleConfirm = () => {
    if (!qtyKey) {
      alertMsg(MSG.NO_SELECTION, '_선택한 항목이 없습니다.');
      return;
    }
    const rows = (qtyGridRef.current?.collectionView?.sourceCollection ??
      qtyRows) as unknown as QtyRow[];
    // 기존 저장분 포함 — EOL 라인을 PKG 라인으로 맞춘 뒤 검증·payload
    syncEolLines(rows, qtyTrackerRef.current);
    const exists = rows.some(
      row =>
        (!Object.hasOwn(row, 'LINE_ID') || row.LINE_ID === null || row.LINE_ID === '') &&
        row.MOD_YN === 'Y'
    );
    if (exists) {
      void setAlert({
        type: 'alert',
        content: t(MSG.REQUIRED_VALUE, '_{0} value is required.').replace('{0}', '라인'),
      });
      return;
    }
    const exists2 = rows.some(
      row =>
        (!Object.hasOwn(row, 'PROD_DATE') || row.PROD_DATE === null || row.PROD_DATE === '') &&
        row.MOD_YN === 'Y'
    );
    if (exists2) {
      void setAlert({
        type: 'alert',
        content: t(MSG.REQUIRED_VALUE, '_{0} value is required.').replace('{0}', '생산일'),
      });
      return;
    }
    const exists3 = rows.some(
      row =>
        (!Object.hasOwn(row, 'PROD_COMP_DATE') ||
          row.PROD_COMP_DATE === null ||
          row.PROD_COMP_DATE === '') &&
        row.MOD_YN === 'Y'
    );
    if (exists3) {
      void setAlert({
        type: 'alert',
        content: t(MSG.REQUIRED_VALUE, '_{0} value is required.').replace('{0}', '종료일'),
      });
      return;
    }
    const payload = toConfirmQtyPayload(rows, { ...qtyKey, sesDivisionId });
    /*
    if (payload.lineId.trim() === '') {
      alertMsg(MSG.NO_SELECTION, '_라인은 필수 입력 사항입니다.');
      return;
    }
    if (payload.prodDate.trim() === '') {
      alertMsg(MSG.NO_SELECTION, '_생산일은 필수 입력 사항입니다.');
      return;
    }
    */
    void (async () => {
      if (!(await confirmMsg(MSG.CONFIRM_CONFIRM, '_확정 하시겠습니까?'))) return;
      applyResult(await callConfirmQty(payload));
    })();
  };

  // ===== [취소] — 빌드 생산 총량 확정 취소 =====
  const handleCancel = () => {
    if (!qtyKey) {
      alertMsg(MSG.NO_SELECTION, '_선택한 항목이 없습니다.');
      return;
    }
    void (async () => {
      if (!(await confirmMsg(MSG.CANCEL_CONFIRM, '_확정을 취소하시겠습니까?'))) return;
      applyResult(await callCancelQty({ ...qtyKey, sesDivisionId }));
    })();
  };
  const handleExcel = () => {
    const g = qtyGridRef.current;
    if (!g || qtyRows.length === 0) return;
    void excelDownloadWithDisplayDates(g, t(LBL.QTY_TITLE, '_빌드 생산 총량 확정'));
    //void GridAction.excelDownload(g as never, t(LBL.QTY_TITLE, '_빌드 생산 총량 확정'));
  };

  // ⭐ 빌드 권한 (build 커서 DPJT_AUTH_TYPE — lib/sampleAuth):
  //   ADMIN/WRITE = 전부 가능 / READ = 조회 전용 → 버튼은 보이되 disabled, 라인·생산일 편집 잠금.
  const authEditable = isSampleAuthEditable(buildRow?.DPJT_AUTH_TYPE);
  const process = processRows.find(row => toText(row.ATTRIBUTE1) === MENU_ID);
  // ⭐ 단계 진행 가능 여부 — process 커서 RUN_FLAG (PKG_SDM2010.FN_GET_PROCESS_RUN_FLAG). 'N' = 이전 단계 미완료 → [확정] 잠금
  const runnable = toText(process?.RUN_FLAG) !== 'N';
  const showConfirm = !!selected && hasButton(BTN.CONFIRM) && buildRow?.QTY_CNF_FLAG !== 'Y';
  const canConfirm = showConfirm && authEditable && runnable && !!qtyKey && qtyRows.length > 0;
  const showCancel = !!selected && hasButton(BTN.CANCEL) && buildRow?.QTY_CNF_FLAG === 'Y';
  const canCancel = showCancel && authEditable && !!qtyKey;
  const showExcel: boolean = qtyRows.length > 0;
  const [picUserName, setPicUserName] = useState<string>('');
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
              onOpenPicUserPopup={handlePicUserPopup}
              picUserName={picUserName}
              picTitle={picTitle}
              canConfirm={authEditable}
            />
            <div className={styles.qtySection}>
              {/* 헤더 2행 = 제목행 / ("* 빌드 No." + [확정][취소]) 행 — 아래 구분선. 그 밑이 그리드 (자체 스크롤) */}
              <div className={styles.qtyHeader}>
                <div className={styles.qtyTitle}>
                  {`2. ${t(LBL.QTY_TITLE, '_빌드 생산 총량 확정')}`}
                </div>
                <div className={styles.qtyToolbar}>
                  <div className={styles.buildNo}>
                    <span
                      className={styles.buildNoLabel}
                    >{`* ${t(LBL.BUILD_NO, '_빌드 No.')}`}</span>
                    <span className={styles.buildNoValue}>{selected?.dpjtBuildNo ?? ''}</span>
                  </div>
                  <div className={styles.actions}>
                    {/* 커스텀 버튼 — 선택+버튼권한이면 노출, 빌드 권한 READ 면 disabled (lib/sampleAuth) */}

                    {showConfirm && (
                      <Button
                        size='small'
                        appearance='contained'
                        onClick={handleConfirm}
                        disabled={!canConfirm}
                      >
                        {t(LBL.CONFIRM, '_확정')}
                      </Button>
                    )}
                    {showCancel && (
                      <Button
                        size='small'
                        appearance='outlined'
                        priority='normal'
                        onClick={handleCancel}
                        disabled={!canCancel}
                      >
                        {t(LBL.CANCEL, '_취소')}
                      </Button>
                    )}
                    {showExcel && (
                      <Button
                        appearance='outlined'
                        priority='normal'
                        size='small'
                        iconComponent={<FileExceldownloadIcon />}
                        onClick={handleExcel}
                      />
                    )}
                  </div>
                </div>
              </div>
              <div className={styles.qtyGrid}>
                <ProdQtyGrid
                  rows={qtyRows}
                  gridRef={qtyGridRef as never}
                  editTrackerRef={qtyTrackerRef}
                  staticColumns={staticColumns[COLUMN_SHEET.QTY]}
                  canEdit={canConfirm}
                />
              </div>
              {/* 예상수율 — qty 시트 O_CURSOR_YLD (2026-12-01, SDM2030 과 같은 컴포넌트) */}
              <div className={styles.yldGrid}>
                <YieldSummaryGrid rows={yldRows} staticColumns={staticColumns[COLUMN_SHEET.YLD]} />
              </div>
            </div>
          </div>
        </div>
      </div>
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
