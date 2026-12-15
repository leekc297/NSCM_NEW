import { type SyntheticEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { apiClient } from '@foundation/apis';
import { BUTTON_TYPE } from '@foundation/constants';
import type { PageProps } from '@foundation/models';
import { MainTitle } from '@shared/components';
import { useTabBtnPermissions, useTabProcQuery } from '@shared/hooks';
import { Accordion, AccordionBody, AccordionHeader, Button, Radio, RadioGroup } from '@shared/lges';
import { useMessageStore, useSessionStore } from '@shared/stores';

import {
  APPROVAL_BTN as BTN,
  APPROVAL_SHEETS as SHEETS,
  type ApprovalUserRow,
  ApprovalListGrid,
  ApprovalTargetGrid,
  ApproverPopup,
  APR_LIST_KEY_BINDING,
  APR_STAT,
  type AprListRow,
  callCancelApproval,
  type CallProcResult,
  callRequestApproval,
  callSaveApproval,
  type DemandInfoDraft,
  type DemandInfoRow,
  EDITABLE_APR_STATS,
  hasDraftChanges,
  initialCheckedMgmtNos,
  isTargetCheckable,
  isTempAprId,
  newTempAprId,
  NotifierPopup,
  pickCutoffVerId,
  type ProcessRow,
  ReadonlyMetaGrid,
  ReqApprovalForm,
  type ReqApprovalDraft,
  type ReqApprovalRow,
  SampleDemandForm,
  type SelectedApproval,
  TARGET_KEY_BINDING,
  TEMP_APR_STAT_COLOR,
  toDemandInfoDraft,
  toReqApprovalDraft,
  type TreeRow,
  type CutoffRow,
} from '../../components/sample-approval';
import { SampleProcessFlow } from '../../components/sample-process-flow';
import { SampleStatusTree, type SelectedBuild } from '../../components/sample-status-tree';
import { toText } from '../../lib/call-proc';
import {
  takePendingBuild,
  usePendingBuildMountSeq,
  usePendingBuildStore,
} from '../../lib/pendingBuild';
import { isSampleAuthEditable } from '../../lib/sampleAuth';

import { ProdOperationTable } from './components/ProdOperationTable';
import { SampleProdGrid } from './components/SampleProdGrid';
import { COLUMN_SHEET, LBL, MENU_ID, MSG } from './sample-prod-approval.constants';
import type { ProdOperationRow, ProdTargetRow } from './sample-prod-approval.types';
import styles from './SampleProdApproval.module.scss';
import { useSampleProdApprovalStore } from './useSampleProdApprovalStore';
import {
  callCreateApprovalContents,
  callCreateProdApproval,
} from './utils/sample-prod-approval.api';
import {
  findCommaCustEvalItem,
  findProdOperationRow,
  hasProdDraftChanges,
  toCreateProdApprovalPayload,
  toProdRows,
} from './utils/sample-prod-approval.payload';

// SDM2060 Sample Prod. Approval (샘플 수요 > 샘플제작 요청 > 제작 품의 — ROUTE_PATH 'spms-demand/sample-prod-approval').
//   ⭐ 정본 원천 = sdm2060/SDM2060_SampleProdApproval_화면설계서_20261014.xlsx + 사내 DB sdm2060/SDM2060_PKG.txt.
//   조회조건(SearchArea) 없음 — 좌측 샘플 현황 Tree(SDM2010 공유)의 빌드 No. 선택이 조회 트리거.
//   좌측 = Tree(공용) / 상단 = ProcessFlow(공용) / 우측 = 세로 스크롤 1개에 [1.]~[6.] 6개 영역 (설계서 레이아웃).
//   ⭐ 골격·[1.][2.][3.][6.]·결재자/통보자 팝업·store 팩토리·임시저장/결재요청/취소 = components/sample-approval 공용 (SDM2050 과 공유).
//   ⭐ [1.] 제목 클릭(설계서 1.1.1) 또는 [신규품의 작성](3.1 — '작성중' 임시 행 + TEMP Key) → approval SP 1본이 [2.~6.] 커서 7본을 내린다.
//   ⭐ [입력정보저장]([5.]/[6.] 사이) = P_SDM2060_SAVE_CREATE_APPROVAL — 체크 관리 No. + [4.] 행별 고객 평가 예정 항목·처리 유형·처리 예정일·담당자
//     (전부 같은 순서의 ',' 리스트) + [3.] 개발단계·기타사항 저장 → 재조회 (2.1.1)
//   ⭐ [결재의뢰 작성] = P_SDM2060_SAVE_APPROVAL_CONTENTS — 저장된 품의로 [6.] 제목·내용 생성 → 재조회 (2026-11-02 분리)
//   ⭐ [임시저장]/[결재요청]/[취소] = PKG_SDM2050 공용 SP (설계서 프로시저 표) / [결재자지정]/[통보자지정] = 공용 팝업.

// [1.]~[6.] 영역 접기/펼치기 — lges Accordion 은 status('opened'|'closed')로만 열림이 정해진다(controlled) → onChange 로 상태를 갱신
type SectionKey = 'list' | 'target' | 'demand' | 'prod' | 'spec' | 'req';
const INITIAL_OPEN_SECTIONS: Record<SectionKey, boolean> = {
  list: true,
  target: true,
  demand: true,
  prod: true,
  spec: true,
  req: true,
};
// 스크롤 컨테이너(flex column) 안에서 영역이 눌려 줄지 않게
const SECTION_SX = { flexShrink: 0 };
// AccordionBody 기본 padding 12px / marginBottom 24px → 헤더 화살표 좌측선에 맞춘 좁은 여백
const SECTION_BODY_SX = { padding: '0 8px 12px', marginBottom: 0 };
// 헤더 우측 버튼 — disabled 면 MUI 가 pointer-events:none 을 걸어 클릭이 아래 헤더로 빠져 영역이 접힌다.
//   pointer-events 를 되살리면 disabled 버튼이 클릭을 삼켜(브라우저는 disabled 버튼 click 을 발생시키지 않음) 헤더 토글이 안 일어난다.
const HEADER_BUTTON_SX = { '&.Mui-disabled': { pointerEvents: 'auto' } };

export const SampleProdApproval = ({ tabId, title }: PageProps<MENU_ID>) => {
  const { t } = useTranslation();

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
  const filters = useSampleProdApprovalStore(s => s.filters);
  const selected = useSampleProdApprovalStore(s => s.selected);
  const aprId = useSampleProdApprovalStore(s => s.aprId);
  const tempAprId = useSampleProdApprovalStore(s => s.tempAprId);
  const inProgressOnly = useSampleProdApprovalStore(s => s.inProgressOnly);
  const staticColumns = useSampleProdApprovalStore(s => s.staticColumns);
  const setTreeFilter = useSampleProdApprovalStore(s => s.setTreeFilter);
  const selectBuild = useSampleProdApprovalStore(s => s.selectBuild);
  const clearBuild = useSampleProdApprovalStore(s => s.clearBuild);
  const selectApproval = useSampleProdApprovalStore(s => s.selectApproval);
  const setTempAprId = useSampleProdApprovalStore(s => s.setTempAprId);
  const refreshSelected = useSampleProdApprovalStore(s => s.refreshSelected);
  const setInProgressOnly = useSampleProdApprovalStore(s => s.setInProgressOnly);
  const fetchStaticColumns = useSampleProdApprovalStore(s => s.fetchStaticColumns);
  const selectNewApproval = useSampleProdApprovalStore(s => s.selectNewApproval);
  const cutoffValue = useSampleProdApprovalStore(s => s.cutoffVerId);
  const setCutoffVerId = useSampleProdApprovalStore(s => s.setCutoffVerId);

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
  const { data: aprListData } = useTabProcQuery<MENU_ID, SHEETS.APR_LIST>({
    menuId: MENU_ID,
    sheetName: SHEETS.APR_LIST,
    tabId,
    filters: filters[SHEETS.APR_LIST],
    enabled: !!filters[SHEETS.APR_LIST],
  });
  const { data: approvalData } = useTabProcQuery<MENU_ID, SHEETS.APPROVAL>({
    menuId: MENU_ID,
    sheetName: SHEETS.APPROVAL,
    tabId,
    filters: filters[SHEETS.APPROVAL],
    enabled: !!filters[SHEETS.APPROVAL],
  });

  const { data: option } = useTabProcQuery<MENU_ID, SHEETS.CUTOFF>({
    menuId: MENU_ID,
    sheetName: SHEETS.CUTOFF,
    tabId,
    filters: filters[SHEETS.CUTOFF],
    enabled: !!filters[SHEETS.CUTOFF],
  });

  const cutoffRows = useMemo<CutoffRow[]>(() => option?.data ?? [], [option]);
  const [cutoffRowList, setCutoffRowList] = useState<CutoffRow[]>([...cutoffRows]);
  // 라디오 기본값 — 값이 없거나 이 빌드 목록에 없으면 CHECKED 행 (빌드 변경 시 store 가 '' 로 비운다)
  useEffect(() => {
    const checkCutoff = cutoffRowList.filter(v => v.CHECKED_FLAG === 'CHECKED');
    if (!cutoffRowList.some(v => v.CUTOFF_VER_ID === cutoffValue) && checkCutoff.length > 0) {
      setCutoffVerId(toText(checkCutoff[0].CUTOFF_VER_ID));
    }
  }, [cutoffRowList, cutoffValue, setCutoffVerId]);

  const [reqDraftChange, setReqDraftChange] = useState<string>('N');
  const treeRows = useMemo<TreeRow[]>(() => treeData?.data ?? [], [treeData]);
  const processRows = useMemo<ProcessRow[]>(() => processData?.data ?? [], [processData]);
  const aprListRows = useMemo<AprListRow[]>(() => aprListData?.data ?? [], [aprListData]);
  // [1.] 표시 행 = 서버 목록 + 마지막 줄에 [신규품의 작성] 임시 행('작성중', 결재의뢰 작성 전 — 서버에 없음)
  const listRows = useMemo<AprListRow[]>(() => {
    // 결재의뢰 작성 전 제목 '-' 자리표시는 비워 보인다 (클릭은 셀 hitTest 라 빈 제목도 선택 가능)
    const serverRows = aprListRows.map(row =>
      toText(row.APR_TIT_NM).trim() === '-' ? { ...row, APR_TIT_NM: '' } : row
    );
    if (!tempAprId || !selected) return serverRows;
    const tempRow: AprListRow = {
      DPJT_KEY: '',
      DPJT_BUILD_NO: selected.dpjtBuildNo,
      DPJT_CODE: selected.dpjtCode,
      APR_ID: tempAprId,
      APR_TIT_NM: '',
      APR_STAT_ID: APR_STAT.WRITING,
      APR_STAT_NM: t(LBL.APR_STAT_WRITING, '_작성중'),
      APR_STAT_COLOR_TYPE: TEMP_APR_STAT_COLOR,
      USER_ID: useSessionStore.getState().session.userId ?? '',
      USER_INFO: '',
      APR_DTM: '',
    };
    return [...serverRows, tempRow];
  }, [aprListRows, tempAprId, selected, t]);
  // 품의 미선택(aprId null)이면 [2.~6.] 는 빈 상태 — 캐시된 이전 품의 커서를 보이지 않게 한다
  const hasApproval = aprId !== null && !!approvalData;
  const targetRows = useMemo<ProdTargetRow[]>(
    () => (hasApproval ? (approvalData?.data ?? []) : []),
    [hasApproval, approvalData]
  );
  const infoRow: DemandInfoRow | undefined = hasApproval ? approvalData?.mid?.[0] : undefined;
  const operationRows = useMemo<ProdOperationRow[]>(
    () => (hasApproval ? (approvalData?.mid2 ?? []) : []),
    [hasApproval, approvalData]
  );
  const reqRowRaw: ReqApprovalRow | undefined = hasApproval ? approvalData?.down?.[0] : undefined;
  // ⭐ 제목 '-' = [결재의뢰 작성] 전 자리표시 (SDM2050 과 같은 규칙) — 제목은 비워 보이고 [6.] 편집·버튼은 잠근다
  //   (참조 고정 — resetDrafts 의존)
  const contentsCreated = !!reqRowRaw && toText(reqRowRaw.APR_TIT_NM).trim() !== '-';
  const reqRow = useMemo<ReqApprovalRow | undefined>(
    () =>
      reqRowRaw && toText(reqRowRaw.APR_TIT_NM).trim() === '-'
        ? { ...reqRowRaw, APR_TIT_NM: '' }
        : reqRowRaw,
    [reqRowRaw]
  );
  const approverRows = useMemo<ApprovalUserRow[]>(
    () => (hasApproval ? (approvalData?.approver ?? []) : []),
    [hasApproval, approvalData]
  );
  const notifierRows = useMemo<ApprovalUserRow[]>(
    () => (hasApproval ? (approvalData?.notifier ?? []) : []),
    [hasApproval, approvalData]
  );

  // ===== 편집 초안 — [2.] 체크 집합 / [3.] 개발단계·기타사항 / [4.] 편집 사본 / [6.] 제목·내용 (서버 커서가 새 단일 원천 — 도착마다 리셋) =====
  const [checked, setChecked] = useState<Set<string>>(() => new Set());
  const [demandDraft, setDemandDraft] = useState<DemandInfoDraft>(() =>
    toDemandInfoDraft(undefined)
  );
  const [reqDraft, setReqDraft] = useState<ReqApprovalDraft>(() => toReqApprovalDraft(undefined));
  // [4.] 편집 사본 — 그리드(wijmo)가 행 객체를 직접 고친다 (SampleProdGrid 주석). 서버 행 도착마다 새 사본
  const [prodRows, setProdRows] = useState<ProdTargetRow[]>([]);
  const resetDrafts = useCallback(() => {
    setChecked(initialCheckedMgmtNos(targetRows));
    setDemandDraft(toDemandInfoDraft(infoRow));
    setProdRows(toProdRows(targetRows));
    if (reqDraftChange === 'N') setReqDraft(toReqApprovalDraft(reqRow));
  }, [targetRows, infoRow, reqRow]);
  useEffect(() => {
    resetDrafts();
  }, [resetDrafts]);

  // [4.] 상단 행 = [2.] 체크 관리 No. (그리드 행 순서). 같은 사본 객체라 체크를 바꿔도 편집값이 남는다
  const prodGridRows = useMemo(
    () => prodRows.filter(row => checked.has(toText(row[TARGET_KEY_BINDING]).trim())),
    [prodRows, checked]
  );
  // [5.] 행 = [2.] 체크 관리 No. (그리드 행 순서) — [4.] 와 같이 체크 선택/해제에 연동.
  //   품의대상 커서에 규격 컬럼(ITEM_NAME·NICK_NAME·CASE_NO·REG_*·ATCH_FILE_NAME)이 함께 온다 (PKG 2026-10-27, mid3 대신)
  const specRows = useMemo(
    () => targetRows.filter(row => checked.has(toText(row[TARGET_KEY_BINDING]).trim())),
    [targetRows, checked]
  );
  // [4.] 하단 공정표 기준 관리 No. — 상단 선택 행, 없으면 첫 행
  const [focusedMgmtNo, setFocusedMgmtNo] = useState('');
  const effectiveFocusMgmtNo = prodGridRows.some(
    row => toText(row[TARGET_KEY_BINDING]).trim() === focusedMgmtNo
  )
    ? focusedMgmtNo
    : toText(prodGridRows[0]?.[TARGET_KEY_BINDING]).trim();
  const operationRow = findProdOperationRow(operationRows, targetRows, effectiveFocusMgmtNo);

  const handleToggleTarget = useCallback((mgmtNo: string) => {
    setChecked(prev => {
      const next = new Set(prev);
      if (next.has(mgmtNo)) next.delete(mgmtNo);
      else next.add(mgmtNo);
      return next;
    });
  }, []);
  // 헤더 체크박스 — 전체 선택/해제
  const handleToggleAllTargets = useCallback(
    (checkAll: boolean) => {
      // CHECKED_AVAIL_YN = 'N' 행은 일괄 선택/해제 대상 아님 — 현재 체크 상태 유지
      setChecked(
        prev =>
          new Set(
            targetRows
              .filter(row =>
                isTargetCheckable(row)
                  ? checkAll
                  : prev.has(toText(row[TARGET_KEY_BINDING]).trim())
              )
              .map(row => toText(row[TARGET_KEY_BINDING]).trim())
              .filter(key => key !== '')
          )
      );
    },
    [targetRows]
  );
  const handleDemandDraftChange = useCallback((patch: Partial<DemandInfoDraft>) => {
    setDemandDraft(prev => ({ ...prev, ...patch }));
  }, []);
  const handleReqDraftChange = useCallback((patch: Partial<ReqApprovalDraft>) => {
    setReqDraft(prev => ({ ...prev, ...patch }));
    setReqDraftChange('Y');
  }, []);

  // mount 시 admin 메타 fetch + Tree 조회 (조회 버튼이 없는 화면 — 진입 즉시)
  useEffect(() => {
    void fetchStaticColumns([
      COLUMN_SHEET.APR_LIST,
      COLUMN_SHEET.TARGET,
      COLUMN_SHEET.SAMPLE_PROD,
      COLUMN_SHEET.SAMPLE_SPEC,
      COLUMN_SHEET.USER_LIST,
      COLUMN_SHEET.FILE_LIST,
      COLUMN_SHEET.POP_APPROVER,
      COLUMN_SHEET.POP_NOTIFIER,
    ]);
    setTreeFilter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabId]);

  // 수정 pending — 초안(체크·개발단계·기타사항·[4.] 편집값·제목·내용)이 서버 값과 다르면 Tree 이동 전에 confirm
  const hasPendingChanges = () =>
    hasApproval &&
    (hasDraftChanges(checked, targetRows, demandDraft, infoRow, reqDraft, reqRow) ||
      hasProdDraftChanges(prodRows, targetRows));
  const confirmPending = async () =>
    !hasPendingChanges() ||
    confirmMsg(MSG.PENDING_SEARCH_CONFIRM, '_수정 중인 내용이 있습니다. 조회하시겠습니까?');

  const handleSelectBuild = (next: SelectedBuild) => {
    if (selected?.dpjtCode === next.dpjtCode && selected?.dpjtBuildNo === next.dpjtBuildNo) return;
    void (async () => {
      if (!(await confirmPending())) return;
      setReqDraftChange('N');
      selectBuild(next);
    })();
  };

  // ===== Tree 프로젝트 노드 클릭 — 선택 해제 = 우측 전부 Clear (초기 상태) =====
  const handleSelectProject = () => {
    if (!selected) return;
    void (async () => {
      if (!(await confirmPending())) return;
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

  // ===== [1.] 제목 클릭 / [신규품의 작성] — approval 조회 =====
  //   auto = 클릭 아닌 선택(아래 effect) — 이탈 confirm 은 진입 경로(빌드 선택·신규품의 작성)에서 이미 거쳤다
  const openedAprIdRef = useRef<string | null>(null);
  const handleSelectApproval = useCallback(
    (row: AprListRow, auto = false) => {
      let chklist: CutoffRow[];
      const nextAprId = toText(row[APR_LIST_KEY_BINDING]).trim();
      if (row.APR_STAT_ID === 'COMPLETE') {
        if (row.CUTOFF_VER_ID !== undefined) {
          chklist = [
            {
              CHECKED_FLAG: 'CHECKED',
              CUTOFF_VER_ID: toText(row.CUTOFF_VER_ID),
              CUTOFF_VER_NM: toText(row.CUTOFF_VER_NM),
              DISABLED_FLAG: 'TRUE',
            },
          ];
        } else {
          chklist = [...cutoffRows];
        }
      } else {
        chklist = [...cutoffRows];
      }
      setCutoffRowList(chklist);
      void (async () => {
        if (!auto && !(await confirmPending())) return;
        setReqDraftChange('N');
        openedAprIdRef.current = nextAprId;
        selectNewApproval(nextAprId, pickCutoffVerId(chklist, row.CUTOFF_VER_ID));
      })();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      selectNewApproval,
      hasApproval,
      checked,
      targetRows,
      demandDraft,
      infoRow,
      reqDraft,
      reqRow,
      prodRows,
      cutoffRows,
    ]
  );
  // 클릭 아닌 품의 선택(SDM2000 품의 ID 링크 진입 · 신규품의 작성 후 새 품의) — 목록·Cutoff 도착 후 1회 연다
  useEffect(() => {
    if (aprId === null) {
      openedAprIdRef.current = null;
      return;
    }
    if (aprId === openedAprIdRef.current || !aprListData || !option) return;
    const row = listRows.find(r => toText(r[APR_LIST_KEY_BINDING]).trim() === aprId);
    if (row) handleSelectApproval(row, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aprId, listRows, option]);
  // ===== [2.] Cutoff 라디오 변경 — 품의가 선택돼 있으면 제목 클릭처럼 그 Cutoff 로 재조회 =====
  const handleCutoffChange = (value: string) => {
    if (aprId === null) {
      setCutoffVerId(value);
      return;
    }
    void (async () => {
      if (!(await confirmPending())) return;
      setReqDraftChange('N');
      setCutoffVerId(value);
    })();
  };
  // ⭐ 신규품의(TEMP) 결재의뢰 작성 → SP 가 정식 APR_ID 를 채번한다(결과 커서엔 없음). 작성 직전 목록 Key 를 기억해 두고,
  //   재조회된 목록에서 그때 없던 품의를 찾아 선택을 옮기고 임시 행을 없앤다. 못 찾으면(채번 실패 등) 그대로 둔다.
  const createdFromRef = useRef<Set<string> | null>(null);
  useEffect(() => {
    const before = createdFromRef.current;
    if (!before || !aprListData) return;
    createdFromRef.current = null;
    const created = aprListRows.find(row => !before.has(toText(row[APR_LIST_KEY_BINDING]).trim()));
    if (!created) return;
    setTempAprId(null);
    selectApproval(toText(created[APR_LIST_KEY_BINDING]).trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aprListData]);

  // 처리 결과 공통 — 실패 alert / EVENT 0 = 처리된 건 없음 (허위성공 방지) / 성공 toast + 재조회
  //   SP 검증 실패는 EVENT 의 다국어 코드(예: 결재자 없음 'MSG01459^ ')를 번역해 띄운다 — MSG 원문은 개발용 문구
  const applyResult = (result: CallProcResult): void => {
    if (!result.ok) {
      void setAlert({
        type: 'alert',
        content: result.messageId
          ? t(result.messageId, '_저장에 실패하였습니다.')
          : result.message || t(MSG.SAVE_FAIL, '_저장에 실패하였습니다.'),
      });
      return;
    }
    if (result.event === 0) {
      alertMsg(MSG.NO_CHANGES, '_수정한 내용이 없습니다.');
      return;
    }
    setToast({ type: 'success', message: t(MSG.SAVED, '_성공적으로 저장되었습니다!') });
    refreshSelected(); // Process 단계 + [1.] 목록 + [2.~6.] 품의 상세 함께 갱신
  };

  // ⭐ 참조 고정 — 팝업이 이 객체로 조회 필터를 만든다 (렌더마다 새 객체면 결재선 조회가 무한 재요청 — SDM2050 2026-09-22 실사고)
  const approvalKey = useMemo<SelectedApproval | null>(
    () => (selected && aprId !== null ? { ...selected, aprId } : null),
    [selected, aprId]
  );

  // ===== [입력정보저장] — 체크 관리 No. + [4.] 행별 편집값 + [3.] 입력값 저장 (설계서 2.) =====
  const handleSaveInput = () => {
    if (!approvalKey) {
      alertMsg(MSG.NO_SELECTION, '_선택한 항목이 없습니다.');
      return;
    }
    if (findCommaCustEvalItem(prodRows, checked) !== null) {
      alertMsg(MSG.CUST_EVAL_ITEM_COMMA, '_고객 평가 예정 항목에는 쉼표(,)를 입력할 수 없습니다.');
      return;
    }
    const payload = toCreateProdApprovalPayload(targetRows, checked, prodRows, demandDraft, {
      ...approvalKey,
      cutoffVerId: cutoffValue,
      sesDivisionId,
    });
    if (!payload) {
      alertMsg(MSG.NO_SELECTION, '_선택한 항목이 없습니다.');
      return;
    }
    void (async () => {
      const result = await callCreateProdApproval(payload);
      if (result.ok && result.event !== 0 && isTempAprId(payload.aprId))
        createdFromRef.current = new Set(
          aprListRows.map(row => toText(row[APR_LIST_KEY_BINDING]).trim())
        );
      applyResult(result);
    })();
  };

  // ===== [결재의뢰 작성] — 입력정보저장으로 생긴 품의의 [6.] 제목·내용 생성 (P_SDM2060_SAVE_APPROVAL_CONTENTS) =====
  const handleCreate = () => {
    if (!approvalKey || isTempAprId(approvalKey.aprId)) {
      alertMsg(MSG.NO_SELECTION, '_선택한 항목이 없습니다.');
      return;
    }
    void (async () => {
      const result = await callCreateApprovalContents({
        ...approvalKey,
        cutoffVerId: cutoffValue,
        sesDivisionId,
      });
      // 생성된 제목·내용이 [6.] 초안을 덮도록 편집 표시 해제
      if (result.ok && result.event !== 0) setReqDraftChange('N');
      applyResult(result);
    })();
  };

  // [신규품의 작성] 자동 결재의뢰 작성 — TEMP Key 품의대상을 직접 조회해 전체 체크로 작성하고, 목록을 직접 조회해 새 APR_ID 를 선택.
  //   화면 쿼리는 applyResult 재조회 1번만 돈다 (TEMP 조회 → 작성 후 재조회 → 새 품의 선택을 화면 쿼리로 돌리면
  //   useTabProcQuery 가 조건 바뀔 때마다 그리드를 비웠다 채워 여러 번 깜빡인다).
  //   creatingRef = 중복 클릭 차단 (임시 행이 없어 작성중 품의 검사로는 응답 전 재클릭을 못 막는다)
  const creatingRef = useRef(false);
  const createNewApproval = async (build: SelectedBuild, tempKey: string) => {
    creatingRef.current = true;
    try {
      const key = { dpjtCode: build.dpjtCode, dpjtBuildNo: build.dpjtBuildNo, sesDivisionId };
      const approval = await apiClient.callProc<MENU_ID, SHEETS.APPROVAL>(
        MENU_ID,
        SHEETS.APPROVAL,
        BUTTON_TYPE.SEARCH,
        { ...key, aprId: tempKey, cutoffVerId: cutoffValue }
      );
      if (approval.code !== '0') {
        void setAlert({
          type: 'alert',
          content: approval.message ?? t('MSG_TBD_SEARCH_FAIL', '_데이터 조회 실패.'),
        });
        return;
      }
      const rows: ProdTargetRow[] = approval.result?.data ?? [];
      const allChecked = new Set<string>(
        rows.map(row => toText(row[TARGET_KEY_BINDING]).trim()).filter(mgmtNo => mgmtNo !== '')
      );
      const payload = toCreateProdApprovalPayload(
        rows,
        allChecked,
        rows,
        toDemandInfoDraft(approval.result?.mid?.[0]),
        { ...build, aprId: tempKey, cutoffVerId: cutoffValue, sesDivisionId }
      );
      if (!payload) {
        alertMsg(MSG.NO_SELECTION, '_선택한 항목이 없습니다.');
        return;
      }
      const before = new Set(aprListRows.map(row => toText(row[APR_LIST_KEY_BINDING]).trim()));
      const result = await callCreateProdApproval(payload);
      if (result.ok && result.event !== 0) {
        const list = await apiClient.callProc<MENU_ID, SHEETS.APR_LIST>(
          MENU_ID,
          SHEETS.APR_LIST,
          BUTTON_TYPE.SEARCH,
          key
        );
        const created = (list.result?.data ?? []).find(
          row => !before.has(toText(row[APR_LIST_KEY_BINDING]).trim())
        );
        if (created) selectApproval(toText(created[APR_LIST_KEY_BINDING]).trim());
      }
      applyResult(result); // 성공 = toast + 재조회 1번 (Process + [1.] + 새 품의 [2.~6.])
    } finally {
      creatingRef.current = false;
    }
  };

  // 설계서 3.1 — [1.] 에 '작성중' 임시 행(TEMP Key)을 붙이고 그 Key 로 조회
  //   ⭐ approval/CREATE 권한이 있으면 임시 행 없이 [2.] 전체 체크로 바로 입력정보저장 (createNewApproval)
  const handleNewApproval = () => {
    if (!selected || creatingRef.current) return;
    void (async () => {
      if (!(await confirmPending())) return;
      setReqDraftChange('N');
      const nextAprId = newTempAprId();
      if (hasButton(BTN.CREATE)) {
        await createNewApproval(selected, nextAprId);
        return;
      }
      setTempAprId(nextAprId);
      selectApproval(nextAprId);
    })();
  };

  // ===== [임시저장] / [결재요청] / [취소] — 공용 SP (키 스칼라 + [6.] 제목·내용 초안) =====
  const handleTempSave = () => {
    if (!approvalKey) {
      alertMsg(MSG.NO_SELECTION, '_선택한 항목이 없습니다.');
      return;
    }
    void (async () => {
      if (!(await confirmMsg(MSG.SAVE_CONFIRM, '_저장 하시겠습니까?'))) return;
      applyResult(
        await callSaveApproval(MENU_ID, {
          ...approvalKey,
          apprTitle: reqDraft.aprTitNm,
          formEditorData: reqDraft.ctn,
          sesDivisionId,
        })
      );
    })();
  };

  const handleApproval = () => {
    if (!approvalKey) {
      alertMsg(MSG.NO_SELECTION, '_선택한 항목이 없습니다.');
      return;
    }
    void (async () => {
      applyResult(
        await callRequestApproval(MENU_ID, {
          ...approvalKey,
          apprTitle: reqDraft.aprTitNm,
          formEditorData: reqDraft.ctn,
          sesDivisionId,
        })
      );
    })();
  };

  const applyTempSave = (result: CallProcResult) => {
    if (!result.ok) {
      void setAlert({
        type: 'alert',
        content: result.messageId
          ? t(result.messageId, '_저장에 실패하였습니다.')
          : result.message || t(MSG.SAVE_FAIL, '_저장에 실패하였습니다.'),
      });
      return;
    }
    if (result.event === 0) {
      alertMsg(MSG.NO_CHANGES, '_수정한 내용이 없습니다.');
      return;
    }
    handleApproval();
  };

  const handleRequest = () => {
    if (!approvalKey) {
      alertMsg(MSG.NO_SELECTION, '_선택한 항목이 없습니다.');
      return;
    }
    void (async () => {
      if (!(await confirmMsg(MSG.SAVE_CONFIRM, '_저장 하시겠습니까?'))) return;
      applyTempSave(
        /*
        applyResult(
          await callRequestApproval(MENU_ID, {
            ...approvalKey,
            apprTitle: reqDraft.aprTitNm,
            formEditorData: reqDraft.ctn,
            sesDivisionId,
          })
        );
        */
        await callSaveApproval(MENU_ID, {
          ...approvalKey,
          apprTitle: reqDraft.aprTitNm,
          formEditorData: reqDraft.ctn,
          sesDivisionId,
        })
      );
    })();
  };

  const handleCancel = () => {
    if (!approvalKey) {
      alertMsg(MSG.NO_SELECTION, '_선택한 항목이 없습니다.');
      return;
    }
    void (async () => {
      if (!(await confirmMsg(MSG.CANCEL_CONFIRM, '_삭제 하시겠습니까?'))) return;
      applyResult(await callCancelApproval(MENU_ID, { ...approvalKey, sesDivisionId }));
    })();
  };

  // ===== 팝업 =====
  const [approverOpen, setApproverOpen] = useState(false);
  const [notifierOpen, setNotifierOpen] = useState(false);
  const handlePopupSaved = () => refreshSelected();

  // ⭐ 빌드 권한 (aprList / approval 커서 DPJT_AUTH_TYPE — lib/sampleAuth):
  //   ADMIN/WRITE = 전부 가능 / READ = 조회 전용 → 버튼은 보이되 disabled, 체크·개발단계·기타사항·[4.] 편집·제목·내용 잠금.
  //   품의 0건 빌드(aprList 빈 커서)는 Tree 빌드 행 DPJT_AUTH_TYPE 으로 판정 — [신규품의 작성] 활성
  const authType =
    aprListRows[0]?.DPJT_AUTH_TYPE ??
    targetRows[0]?.DPJT_AUTH_TYPE ??
    infoRow?.DPJT_AUTH_TYPE ??
    treeRows.find(row => toText(row.DPJT_BUILD_NO) === selected?.dpjtBuildNo)?.DPJT_AUTH_TYPE;
  // ⭐ 단계 진행 가능 여부 — process 커서 RUN_FLAG (PKG_SDM2010.FN_GET_PROCESS_RUN_FLAG). 'N' = 이전 단계 미완료 → 버튼 전부 잠금
  const runnable =
    toText(processRows.find(row => toText(row.ATTRIBUTE1) === MENU_ID)?.RUN_FLAG) !== 'N';
  const authEditable = isSampleAuthEditable(authType) && runnable;
  const canNew = !!selected && authEditable;
  const canEditApproval = hasApproval && authEditable;
  // 작성중 품의(신규품의 임시 행 포함)만 [2.]~[4.] 편집 · [6.] 제목·내용 편집 + 하단 버튼 활성
  const aprStatId = toText(
    listRows.find(row => toText(row[APR_LIST_KEY_BINDING]).trim() === aprId)?.APR_STAT_ID
  );
  const canEditDraft = canEditApproval && EDITABLE_APR_STATS.has(aprStatId);
  // [6.] 제목·내용 편집 + 결재자/통보자 지정 = [결재의뢰 작성] 후 (입력정보저장만 한 '-' 제목 품의는 잠금)
  const canAssign = canEditDraft && contentsCreated;
  const showCreate = hasButton(BTN.CREATE);
  const showSave = hasButton(BTN.SAVE);
  const showRequest = hasButton(BTN.REQUEST);
  const showCancel = hasButton(BTN.CANCEL);

  const [openSections, setOpenSections] = useState(INITIAL_OPEN_SECTIONS);
  const sectionStatus = (key: SectionKey) => (openSections[key] ? 'opened' : 'closed');
  const handleSectionChange = (key: SectionKey) => (_e: SyntheticEvent, expanded: boolean) =>
    setOpenSections(prev => ({ ...prev, [key]: expanded }));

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
          <SampleProcessFlow rows={processRows} menuId={MENU_ID} build={selected ?? undefined} />
          {/* 우측 스크롤 1개 — [1.]~[6.] 영역 (설계서 레이아웃). 영역마다 lges Accordion — 좌측 화살표로 접기/펼치기,
              헤더 우측 버튼은 클릭이 헤더 토글로 번지지 않게 stopPropagation */}
          <div className={styles.scroll}>
            <Accordion
              status={sectionStatus('list')}
              onChange={handleSectionChange('list')}
              sx={SECTION_SX}
            >
              <AccordionHeader
                title={`1. ${t(LBL.APR_LIST_TITLE, '_제작품의 목록')}`}
                rightButtons={[
                  {
                    appearance: 'outlined',
                    priority: 'normal',
                    buttonLabel: t(LBL.NEW_APPROVAL, '_신규품의 작성'),
                    disabled: !canNew,
                    sx: HEADER_BUTTON_SX,
                    onClick: e => {
                      e.stopPropagation();
                      handleNewApproval();
                    },
                  },
                ]}
              />
              <AccordionBody sx={SECTION_BODY_SX}>
                <div className={styles.listGrid}>
                  <ApprovalListGrid
                    rows={listRows}
                    staticColumns={staticColumns[COLUMN_SHEET.APR_LIST]}
                    selectedAprId={aprId}
                    onSelectApproval={handleSelectApproval}
                  />
                </div>
              </AccordionBody>
            </Accordion>
            <div className={styles.pbox}>
              <div className={styles.box}>
                <RadioGroup
                  onChange={(_, v) => handleCutoffChange(String(v))}
                  sx={{
                    display: 'flex',
                    flexDirection: 'row',
                    gap: '12px',
                  }}
                  value={cutoffValue}
                >
                  {cutoffRowList.map(vo => (
                    <Radio
                      key={String(vo.CUTOFF_VER_ID)}
                      value={String(vo.CUTOFF_VER_ID)}
                      labelText={String(vo.CUTOFF_VER_NM)}
                      checked={cutoffValue === vo.CUTOFF_VER_ID ? true : false}
                      // Cutoff 변경 = 품의 미선택이면 [신규품의 작성] 가능할 때만(빌드 선택·권한·진행 가능), 품의 선택 중이면 작성중 품의만
                      disabled={
                        String(vo.DISABLED_FLAG) === 'TRUE' ||
                        (aprId === null ? !canNew : !canEditDraft)
                      }
                    />
                  ))}
                </RadioGroup>
              </div>
            </div>
            <Accordion
              status={sectionStatus('target')}
              onChange={handleSectionChange('target')}
              sx={SECTION_SX}
            >
              <AccordionHeader title={`2. ${t(LBL.TARGET_TITLE, '_품의대상')}`} />
              <AccordionBody sx={SECTION_BODY_SX}>
                <div className={styles.targetGrid}>
                  <ApprovalTargetGrid
                    rows={targetRows}
                    staticColumns={staticColumns[COLUMN_SHEET.TARGET]}
                    checked={checked}
                    onToggle={handleToggleTarget}
                    onToggleAll={handleToggleAllTargets}
                    canEdit={canEditDraft}
                  />
                </div>
              </AccordionBody>
            </Accordion>

            <Accordion
              status={sectionStatus('demand')}
              onChange={handleSectionChange('demand')}
              sx={SECTION_SX}
            >
              <AccordionHeader title={`3. ${t(LBL.DEMAND_TITLE, '_샘플 요청정보')}`} />
              <AccordionBody sx={SECTION_BODY_SX}>
                <SampleDemandForm
                  info={infoRow}
                  draft={demandDraft}
                  onDraftChange={handleDemandDraftChange}
                  canEdit={canEditDraft}
                />
              </AccordionBody>
            </Accordion>

            <Accordion
              status={sectionStatus('prod')}
              onChange={handleSectionChange('prod')}
              sx={SECTION_SX}
            >
              <AccordionHeader title={`4. ${t(LBL.PROD_TITLE, '_샘플 제작 정보')}`} />
              <AccordionBody sx={SECTION_BODY_SX}>
                <div className={styles.prodGrid}>
                  <SampleProdGrid
                    rows={prodGridRows}
                    staticColumns={staticColumns[COLUMN_SHEET.SAMPLE_PROD]}
                    canEdit={canEditDraft}
                    onFocusRow={setFocusedMgmtNo}
                  />
                </div>
                <ProdOperationTable row={operationRow} />
              </AccordionBody>
            </Accordion>

            <Accordion
              status={sectionStatus('spec')}
              onChange={handleSectionChange('spec')}
              sx={SECTION_SX}
            >
              <AccordionHeader title={`5. ${t(LBL.SPEC_TITLE, '_샘플 규격 정보')}`} />
              <AccordionBody sx={SECTION_BODY_SX}>
                <div className={styles.specGrid}>
                  <ReadonlyMetaGrid
                    rows={specRows}
                    staticColumns={staticColumns[COLUMN_SHEET.SAMPLE_SPEC]}
                    className={styles.grid}
                  />
                </div>
              </AccordionBody>
            </Accordion>

            {/* [5.]/[6.] 사이 구분선 + 우측 [입력정보저장] */}
            {showCreate && (
              <div className={styles.saveBar}>
                <Button
                  size='small'
                  appearance='outlined'
                  priority='normal'
                  onClick={handleSaveInput}
                  disabled={!canEditDraft}
                >
                  {t(LBL.SAVE_INPUT, '_입력정보저장')}
                </Button>
              </div>
            )}

            <Accordion
              status={sectionStatus('req')}
              onChange={handleSectionChange('req')}
              sx={SECTION_SX}
            >
              <AccordionHeader
                title={`6. ${t(LBL.REQ_TITLE, '_결재의뢰')}`}
                rightButtons={
                  showCreate
                    ? [
                        {
                          appearance: 'outlined',
                          priority: 'normal',
                          buttonLabel: t(LBL.CREATE_APPROVAL, '_결재의뢰 작성'),
                          // 작성중 품의만 (결재중·완료 등 품의는 잠금)
                          disabled: !canEditDraft || (aprId !== null && isTempAprId(aprId)),
                          sx: HEADER_BUTTON_SX,
                          onClick: e => {
                            e.stopPropagation();
                            handleCreate();
                          },
                        },
                      ]
                    : []
                }
              />
              <AccordionBody sx={SECTION_BODY_SX}>
                <ReqApprovalForm
                  menuId={MENU_ID}
                  req={reqRow}
                  draft={reqDraft}
                  onDraftChange={handleReqDraftChange}
                  approverRows={approverRows}
                  notifierRows={notifierRows}
                  staticColumns={staticColumns[COLUMN_SHEET.USER_LIST]}
                  fileColumns={staticColumns[COLUMN_SHEET.FILE_LIST]}
                  canEdit={canAssign}
                />

                {/* 하단 버튼 — [결재자지정][통보자지정][취소][임시저장][결재요청] (설계서 결재의뢰 목업) */}
                <div className={styles.actions}>
                  <Button
                    size='small'
                    appearance='outlined'
                    priority='normal'
                    onClick={() => setApproverOpen(true)}
                    disabled={!canAssign}
                  >
                    {t(LBL.ASSIGN_APPROVER, '_결재자지정')}
                  </Button>
                  <Button
                    size='small'
                    appearance='outlined'
                    priority='normal'
                    onClick={() => setNotifierOpen(true)}
                    disabled={!canAssign}
                  >
                    {t(LBL.ASSIGN_NOTIFIER, '_통보자지정')}
                  </Button>
                  {showCancel && (
                    <Button
                      size='small'
                      appearance='outlined'
                      priority='normal'
                      onClick={handleCancel}
                      disabled={!canEditDraft}
                    >
                      {t(LBL.CANCEL, '_취소')}
                    </Button>
                  )}
                  {showSave && (
                    <Button
                      size='small'
                      appearance='outlined'
                      priority='normal'
                      onClick={handleTempSave}
                      disabled={!canAssign}
                    >
                      {t(LBL.TEMP_SAVE, '_임시저장')}
                    </Button>
                  )}
                  {showRequest && (
                    <Button
                      size='small'
                      appearance='contained'
                      onClick={handleRequest}
                      disabled={!canAssign}
                    >
                      {t(LBL.REQUEST_APPROVAL, '_결재요청')}
                    </Button>
                  )}
                </div>
              </AccordionBody>
            </Accordion>
          </div>
        </div>
      </div>
      <ApproverPopup
        menuId={MENU_ID}
        open={approverOpen}
        target={approvalKey}
        staticColumns={staticColumns[COLUMN_SHEET.POP_APPROVER]}
        onClose={() => setApproverOpen(false)}
        onSaved={handlePopupSaved}
      />
      <NotifierPopup
        menuId={MENU_ID}
        open={notifierOpen}
        target={approvalKey}
        staticColumns={staticColumns[COLUMN_SHEET.POP_NOTIFIER]}
        onClose={() => setNotifierOpen(false)}
        onSaved={handlePopupSaved}
      />
    </>
  );
};
