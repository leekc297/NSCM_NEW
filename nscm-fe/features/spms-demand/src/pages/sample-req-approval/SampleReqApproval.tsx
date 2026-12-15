import { type SyntheticEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { PageProps } from '@foundation/models';
import { MainTitle } from '@shared/components';
import { useTabBtnPermissions, useTabProcQuery } from '@shared/hooks';
import { Accordion, AccordionBody, AccordionHeader, Button, Radio, RadioGroup } from '@shared/lges';
import { useMessageStore, useSessionStore } from '@shared/stores';

import {
  APPROVAL_BTN as BTN,
  APPROVAL_COLUMN_SHEET as COLUMN_SHEET,
  APPROVAL_LBL as LBL,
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
  ReqApprovalForm,
  type ReqApprovalDraft,
  type ReqApprovalRow,
  SampleDemandForm,
  type SelectedApproval,
  TARGET_KEY_BINDING,
  type TargetRow,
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

import { MENU_ID, MSG, LBL as LBLR } from './sample-req-approval.constants';
import styles from './SampleReqApproval.module.scss';
import { useSampleReqApprovalStore } from './useSampleReqApprovalStore';
import { callCreateApproval, callCreateApprovalContents } from './utils/sample-req-approval.api';
import { toCreateApprovalPayload } from './utils/sample-req-approval.payload';

// SDM2050 Sample Req. Approval (샘플 수요 > 샘플제작 요청 > 요청 품의 — ROUTE_PATH 'spms-demand/sample-req-approval').
//   ⭐ 정본 원천 = sdm2050/SDM2050_SampleReqApproval_화면설계서_20260921.xlsx + 사내 DB sdm2050/SDM2050_PKG.txt.
//   조회조건(SearchArea) 없음 — 좌측 샘플 현황 Tree(SDM2010 공유)의 빌드 No. 선택이 조회 트리거.
//   좌측 = Tree(공용) / 상단 = ProcessFlow(공용) / 우측 = 세로 스크롤 1개에 [1.]~[4.] 4개 영역 (설계서 레이아웃).
//   ⭐ [1.] 제목 클릭(설계서 1.1.1) 또는 [신규품의 작성](3.1 — '작성중' 임시 행 + TEMP Key) → approval SP 1본이 [2.~4.] 커서 5본을 내린다.
//   ⭐ [입력정보저장]([3.]/[4.] 사이) = P_SDM2050_SAVE_CREATE_APPROVAL — 체크 관리 No.('^' 리스트) + [3.] 개발단계·기타사항 저장 (TEMP 면 APR_ID 채번)
//   ⭐ [결재의뢰 작성] = P_SDM2050_SAVE_APPROVAL_CONTENTS — 저장된 품의로 [4.] 제목·내용 생성 → 재조회 (2026-11-02 분리)
//   ⭐ [임시저장] = P_SDM2050_SAVE_SAMPLE_REQ_APPROVAL / [결재요청] = P_SDM2050_CNF_SAMPLE_REQ_APPROVAL (키 스칼라 + [4.] 제목·내용)
//   ⭐ [결재자지정]/[통보자지정] = 팝업 (저장 후 재조회로 [4.] 결재자·통보자 정보 갱신) / [취소] = P_SDM2050_CANCEL_REQ_APPROVAL (키 스칼라 — TEMP 품의 삭제).
//   ⭐ [1.]~[4.] 컴포넌트·팝업·store 팩토리·임시저장/결재요청/취소 호출 = components/sample-approval 공용 (SDM2060 제작 품의와 공유).

// [1.]~[4.] 영역 접기/펼치기 — lges Accordion 은 status('opened'|'closed')로만 열림이 정해진다(controlled) → onChange 로 상태를 갱신
type SectionKey = 'list' | 'target' | 'demand' | 'req';
const INITIAL_OPEN_SECTIONS: Record<SectionKey, boolean> = {
  list: true,
  target: true,
  demand: true,
  req: true,
};
// 스크롤 컨테이너(flex column) 안에서 영역이 눌려 줄지 않게
const SECTION_SX = { flexShrink: 0 };
// [2.] — Cutoff 라디오(styles.box)를 헤더 줄 우측에 띄우는 기준
const TARGET_SECTION_SX = { ...SECTION_SX, position: 'relative' as const };
// AccordionBody 기본 padding 12px / marginBottom 24px → 헤더 화살표 좌측선에 맞춘 좁은 여백
const SECTION_BODY_SX = { padding: '0 8px 12px', marginBottom: 0 };
// 헤더 우측 버튼 — disabled 면 MUI 가 pointer-events:none 을 걸어 클릭이 아래 헤더로 빠져 영역이 접힌다.
//   pointer-events 를 되살리면 disabled 버튼이 클릭을 삼켜(브라우저는 disabled 버튼 click 을 발생시키지 않음) 헤더 토글이 안 일어난다.
const HEADER_BUTTON_SX = { '&.Mui-disabled': { pointerEvents: 'auto' } };

export const SampleReqApproval = ({ tabId, title }: PageProps<MENU_ID>) => {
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
  const filters = useSampleReqApprovalStore(s => s.filters);
  const selected = useSampleReqApprovalStore(s => s.selected);
  const aprId = useSampleReqApprovalStore(s => s.aprId);
  const tempAprId = useSampleReqApprovalStore(s => s.tempAprId);
  const inProgressOnly = useSampleReqApprovalStore(s => s.inProgressOnly);
  const staticColumns = useSampleReqApprovalStore(s => s.staticColumns);
  const setTreeFilter = useSampleReqApprovalStore(s => s.setTreeFilter);
  const selectBuild = useSampleReqApprovalStore(s => s.selectBuild);
  const clearBuild = useSampleReqApprovalStore(s => s.clearBuild);
  const selectApproval = useSampleReqApprovalStore(s => s.selectApproval);
  const selectNewApproval = useSampleReqApprovalStore(s => s.selectNewApproval);
  const cutoffValue = useSampleReqApprovalStore(s => s.cutoffVerId);
  const setCutoffVerId = useSampleReqApprovalStore(s => s.setCutoffVerId);
  const setTempAprId = useSampleReqApprovalStore(s => s.setTempAprId);
  const refreshSelected = useSampleReqApprovalStore(s => s.refreshSelected);
  const setInProgressOnly = useSampleReqApprovalStore(s => s.setInProgressOnly);
  const fetchStaticColumns = useSampleReqApprovalStore(s => s.fetchStaticColumns);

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
  // 품의 미선택(aprId null)이면 [2.~4.] 는 빈 상태 — 캐시된 이전 품의 커서를 보이지 않게 한다
  const hasApproval = aprId !== null && !!approvalData;
  const targetRows = useMemo<TargetRow[]>(
    () => (hasApproval ? (approvalData?.data ?? []) : []),
    [hasApproval, approvalData]
  );
  const infoRow: DemandInfoRow | undefined = hasApproval ? approvalData?.mid?.[0] : undefined;
  const reqRowRaw: ReqApprovalRow | undefined = hasApproval ? approvalData?.down?.[0] : undefined;
  // ⭐ [입력정보저장](SAVE_CREATE)이 품의 행을 제목 '-' 자리표시로 만든다 → '-' = [결재의뢰 작성] 전.
  //   제목은 비워 보이고 [4.] 편집·버튼은 잠근다 (참조 고정 — resetDrafts 의존)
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

  // ===== 편집 초안 — [2.] 체크 집합 / [3.] 개발단계·기타사항 / [4.] 제목·내용 (서버 커서가 새 단일 원천 — 도착마다 리셋) =====
  const [checked, setChecked] = useState<Set<string>>(() => new Set());
  const [demandDraft, setDemandDraft] = useState<DemandInfoDraft>(() =>
    toDemandInfoDraft(undefined)
  );
  const [reqDraft, setReqDraft] = useState<ReqApprovalDraft>(() => toReqApprovalDraft(undefined));
  const resetDrafts = useCallback(() => {
    setChecked(initialCheckedMgmtNos(targetRows));
    setDemandDraft(toDemandInfoDraft(infoRow));
    if (reqDraftChange === 'N') setReqDraft(toReqApprovalDraft(reqRow));
  }, [targetRows, infoRow, reqRow]);

  useEffect(() => {
    resetDrafts();
  }, [resetDrafts]);

  const handleToggleTarget = useCallback((mgmtNo: string) => {
    setChecked(prev => {
      const next = new Set(prev);
      if (next.has(mgmtNo)) next.delete(mgmtNo);
      else next.add(mgmtNo);
      return next;
    });
  }, []);
  // 헤더 체크박스 — 전체 선택/해제 (2026-09-22 사용자 요청)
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
      COLUMN_SHEET.USER_LIST,
      COLUMN_SHEET.FILE_LIST,
      COLUMN_SHEET.POP_APPROVER,
      COLUMN_SHEET.POP_NOTIFIER,
    ]);
    setTreeFilter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabId]);

  // 수정 pending — 초안(체크·개발단계·기타사항·제목·내용)이 서버 값과 다르면 Tree 이동 전에 confirm
  const hasPendingChanges = () =>
    hasApproval && hasDraftChanges(checked, targetRows, demandDraft, infoRow, reqDraft, reqRow);
  const confirmPending = async () =>
    !hasPendingChanges() ||
    confirmMsg(MSG.PENDING_SEARCH_CONFIRM, '_수정 중인 내용이 있습니다. 조회하시겠습니까?');

  // ===== Tree 빌드 No. 선택 — process/aprList 필터 확정 (품의 선택 해제) =====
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
  // 설계서 3.1 — [1.] 에 '작성중' 임시 행(TEMP Key)을 붙이고 그 Key 로 조회
  const handleNewApproval = () => {
    if (!selected) return;
    void (async () => {
      if (!(await confirmPending())) return;
      setReqDraftChange('N');
      const nextAprId = newTempAprId();
      setTempAprId(nextAprId);
      selectApproval(nextAprId);
    })();
  };

  // ⭐ 신규품의(TEMP) 입력정보저장 → SP 가 정식 APR_ID 를 채번한다. 저장 직전 목록 Key 를 기억해 두고,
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
    refreshSelected(); // Process 단계 + [1.] 목록 + [2.~4.] 품의 상세 함께 갱신
  };

  // ⭐ 참조 고정 — 팝업이 이 객체로 조회 필터를 만든다. 렌더마다 새 객체면 쿼리 키가 계속 바뀌어 결재선 조회가
  //   무한 재요청된다 (2026-09-22 실사고 — 팝업 스피너가 안 꺼짐)
  const approvalKey = useMemo<SelectedApproval | null>(
    () => (selected && aprId !== null ? { ...selected, aprId } : null),
    [selected, aprId]
  );

  // ===== [입력정보저장] — 체크 관리 No. + [3.] 입력값 저장 (설계서 2.) =====
  const handleSaveInput = () => {
    if (!approvalKey) {
      alertMsg(MSG.NO_SELECTION, '_선택한 항목이 없습니다.');
      return;
    }
    const payload = toCreateApprovalPayload(targetRows, checked, demandDraft, {
      ...approvalKey,
      cutoffVerId: cutoffValue,
      sesDivisionId,
    });
    if (!payload) {
      alertMsg(MSG.NO_SELECTION, '_선택한 항목이 없습니다.');
      return;
    }
    void (async () => {
      const result = await callCreateApproval(payload);
      if (result.ok && result.event !== 0 && isTempAprId(payload.aprId))
        createdFromRef.current = new Set(
          aprListRows.map(row => toText(row[APR_LIST_KEY_BINDING]).trim())
        );
      applyResult(result);
    })();
  };

  // ===== [결재의뢰 작성] — 입력정보저장으로 생긴 품의의 [4.] 제목·내용 생성 =====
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
      // 생성된 제목·내용이 [4.] 초안을 덮도록 편집 표시 해제
      if (result.ok && result.event !== 0) setReqDraftChange('N');
      applyResult(result);
    })();
  };

  // ===== [임시저장] / [결재요청] — 키 스칼라 + [4.] 제목·내용 초안 (utils/sample-req-approval.api) =====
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
  //   ADMIN/WRITE = 전부 가능 / READ = 조회 전용 → 버튼은 보이되 disabled, 체크·개발단계·기타사항·제목·내용 편집 잠금.
  //   [3.] 고정표의 개발단계 드롭다운·기타사항 textarea 도 같은 판정으로 disabled.
  //   품의 0건 빌드(aprList 빈 커서)는 Tree 빌드 행 DPJT_AUTH_TYPE 으로 판정 — [신규품의 작성] 활성 (2026-10-06)
  const authType =
    aprListRows[0]?.DPJT_AUTH_TYPE ??
    targetRows[0]?.DPJT_AUTH_TYPE ??
    infoRow?.DPJT_AUTH_TYPE ??
    treeRows.find(row => toText(row.DPJT_BUILD_NO) === selected?.dpjtBuildNo)?.DPJT_AUTH_TYPE;
  const authEditable = isSampleAuthEditable(authType);
  const canNew = !!selected && authEditable;
  const canEditApproval = hasApproval && authEditable;
  // 작성중 품의(신규품의 임시 행 포함)만 [2.] 체크 · [3.] 개발단계·기타사항 · [4.] 제목·내용 편집 + 하단 버튼 활성 (2026-09-30 / 10-02)
  const aprStatId = toText(
    listRows.find(row => toText(row[APR_LIST_KEY_BINDING]).trim() === aprId)?.APR_STAT_ID
  );
  const canEditDraft = canEditApproval && EDITABLE_APR_STATS.has(aprStatId);
  // [4.] 제목·내용 편집 + 결재자/통보자 지정 = [결재의뢰 작성] 후 (입력정보저장만 한 '-' 제목 품의는 잠금)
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
          {/* 우측 스크롤 1개 — [1.]~[4.] 영역 (설계서 레이아웃). 영역마다 lges Accordion — 좌측 화살표로 접기/펼치기,
              헤더 우측 버튼은 클릭이 헤더 토글로 번지지 않게 stopPropagation */}
          <div className={styles.scroll}>
            <Accordion
              status={sectionStatus('list')}
              onChange={handleSectionChange('list')}
              sx={SECTION_SX}
            >
              <AccordionHeader
                title={`1. ${t(LBLR.APR_LIST_TITLE, '_요청품의 목록')}`}
                rightButtons={[
                  {
                    appearance: 'outlined',
                    priority: 'normal',
                    buttonLabel: t(LBLR.NEW_APPROVAL, '_신규품의 작성'),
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
                      // Cutoff 변경 = 품의 미선택이면 [신규품의 작성] 가능할 때만(빌드 선택·권한), 품의 선택 중이면 작성중 품의만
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
              sx={TARGET_SECTION_SX}
            >
              <AccordionHeader title={`2. ${t(LBLR.TARGET_TITLE, '_품의대상')}`} />
              <AccordionBody sx={SECTION_BODY_SX}>
                <div>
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
                </div>
              </AccordionBody>
            </Accordion>

            <Accordion
              status={sectionStatus('demand')}
              onChange={handleSectionChange('demand')}
              sx={SECTION_SX}
            >
              <AccordionHeader title={`3. ${t(LBLR.DEMAND_TITLE, '_샘플 요청정보')}`} />
              <AccordionBody sx={SECTION_BODY_SX}>
                <SampleDemandForm
                  info={infoRow}
                  draft={demandDraft}
                  onDraftChange={handleDemandDraftChange}
                  canEdit={canEditDraft}
                />
              </AccordionBody>
            </Accordion>

            {/* [3.]/[4.] 사이 구분선 + 가운데 [입력정보저장] */}
            {showCreate && (
              <div className={styles.saveBar}>
                <Button
                  size='small'
                  appearance='outlined'
                  priority='normal'
                  onClick={handleSaveInput}
                  disabled={!canEditDraft}
                >
                  {t(LBLR.SAVE_INPUT, '_입력정보저장')}
                </Button>
              </div>
            )}

            <Accordion
              status={sectionStatus('req')}
              onChange={handleSectionChange('req')}
              sx={SECTION_SX}
            >
              <AccordionHeader
                title={`4. ${t(LBLR.REQ_TITLE, '_결재의뢰')}`}
                rightButtons={
                  showCreate
                    ? [
                        {
                          appearance: 'outlined',
                          priority: 'normal',
                          buttonLabel: t(LBLR.CREATE_APPROVAL, '_결재의뢰 작성'),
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
                    {t(LBLR.ASSIGN_APPROVER, '_결재자지정')}
                  </Button>
                  <Button
                    size='small'
                    appearance='outlined'
                    priority='normal'
                    onClick={() => setNotifierOpen(true)}
                    disabled={!canAssign}
                  >
                    {t(LBLR.ASSIGN_NOTIFIER, '_통보자지정')}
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
                      {t(LBLR.TEMP_SAVE, '_임시저장')}
                    </Button>
                  )}
                  {showRequest && (
                    <Button
                      size='small'
                      appearance='contained'
                      onClick={handleRequest}
                      disabled={!canAssign}
                    >
                      {t(LBLR.REQUEST_APPROVAL, '_결재요청')}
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
