import { type SyntheticEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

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
  checkedMgmtNosInOrder,
  EDITABLE_APR_STATS,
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
  type SelectedApproval,
  TARGET_KEY_BINDING,
  TEMP_APR_STAT_COLOR,
  toReqApprovalDraft,
  type TreeRow,
  type CutoffRow,
} from '../../components/sample-approval';
import {
  type ApprovalFileResult,
  uploadSoltFile,
  fetchSoltFiles,
  deleteSoltFile,
  relinkSoltFile,
} from '../../components/sample-approval/sampleApproval.api';
import type { ApprovalFileRow } from '../../components/sample-approval/sampleApproval.types';
import { SampleProcessFlow } from '../../components/sample-process-flow';
import { SampleStatusTree, type SelectedBuild } from '../../components/sample-status-tree';
import {
  downloadAttachFile,
  isAttachFileTooLarge,
  MAX_ATTACH_FILE_MB,
} from '../../lib/attach-file';
import { toText } from '../../lib/call-proc';
import {
  takePendingBuild,
  usePendingBuildMountSeq,
  usePendingBuildStore,
} from '../../lib/pendingBuild';
import { isSampleAuthEditable } from '../../lib/sampleAuth';

import { ShipDemandForm } from './components/ShipDemandForm';
import { ShipEvalForm } from './components/ShipEvalForm';
import { ShipInfoGrid } from './components/ShipInfoGrid';
import {
  APPROVAL_MENU_ID,
  ATTACH_SLOTS,
  type AttachSlotKey,
  COLUMN_SHEET,
  LBL,
  MENU_ID,
  MSG,
  MENU_ID2050,
} from './sample-ship-approval.constants';
import type {
  ShipDraft,
  ShipFiles,
  ShipInfoRow,
  ShipTargetRow,
} from './sample-ship-approval.types';
import styles from './SampleShipApproval.module.scss';
import { useSampleShipApprovalStore } from './useSampleShipApprovalStore';
import {
  ATCH_FILE_DOWNLOAD_URL,
  callCreateApprovalContents,
  callCreateShipApproval,
} from './utils/sample-ship-approval.api';
import {
  findCaretShipText,
  hasShipDraftChanges,
  toCreateShipApprovalPayload,
  toShipDraft,
  toShipRows,
} from './utils/sample-ship-approval.payload';

// SDM3010 Sample Ship. Approval (샘플 수요 > 출하 품의 > 출하 품의 — ROUTE_PATH 'spms-demand/sample-ship-approval').
//   ⭐ 정본 원천 = sdm3010/SDM3010_SampleShipApproval_화면설계서_20261024.xlsx + 사내 DB sdm3010/SDM3010_PKG.txt.
//   조회조건(SearchArea) 없음 — 좌측 샘플 현황 Tree(SDM2010 공유)의 빌드 No. 선택이 조회 트리거.
//   좌측 = Tree(공용) / 상단 = ProcessFlow(공용) / 우측 = 세로 스크롤 1개에 [1.]~[5.] 5개 영역 (설계서 레이아웃).
//   ⭐ 골격·[1.][2.][5.]·결재자/통보자 팝업·store 팩토리·임시저장/결재요청/취소 = components/sample-approval 공용 (SDM2050/2060 과 공유).
//   ⭐ [1.] 제목 클릭(설계서 1.1.1) 또는 [신규품의 작성](3.1 — '작성중' 임시 행 + TEMP Key) → approval SP 1본이 [2.~5.] 커서를 내린다
//     ([3.] 상단·[4.] = mid 단건 / [3.] 하단 출하 정보 = 품의대상 커서(data)의 관리 No. 별 컬럼 — 출하품의_20261027.xlsx [변경] 시트).
//   ⭐ [입력정보저장]([4.]/[5.] 사이) = P_SDM3010_SAVE_CREATE_APPROVAL — 체크 관리 No. + 그 행들의 [3.] 출하 정보('^' 리스트) + [4.] 입력값
//     + 새 첨부(base64 CLOB) 저장 → 재조회 (2.1.1)
//   ⭐ [결재의뢰 작성] = P_SDM3010_SAVE_APPROVAL_CONTENTS — 저장된 품의로 [5.] 제목·내용 생성 → 재조회 (2026-11-02 분리)
//   ⭐ [4.] 첨부 [×] = 새로 고른 파일은 선택 취소, 저장된 첨부는 P_SDM3010_DELETE_ATCH_FILE 로 즉시 삭제 (2026-11-02)
//   ⭐ [임시저장]/[결재요청]/[취소] = PKG_SDM2050 공용 SP (설계서 프로시저 표) / [결재자지정]/[통보자지정] = 공용 팝업.
//   ⭐ 첨부 다운로드 = atchFile/DOWNLOAD → PKG_SPL1010.P_SPL1010_GET_ATCH_FILE (lib/attach-file — base64 조각 커서).

// [1.]~[5.] 영역 접기/펼치기 — lges Accordion 은 status('opened'|'closed')로만 열림이 정해진다(controlled) → onChange 로 상태를 갱신
type SectionKey = 'list' | 'target' | 'demand' | 'eval' | 'req';
const INITIAL_OPEN_SECTIONS: Record<SectionKey, boolean> = {
  list: true,
  target: true,
  demand: true,
  eval: true,
  req: true,
};
// 스크롤 컨테이너(flex column) 안에서 영역이 눌려 줄지 않게
const SECTION_SX = { flexShrink: 0 };
// AccordionBody 기본 padding 12px / marginBottom 24px → 헤더 화살표 좌측선에 맞춘 좁은 여백
const SECTION_BODY_SX = { padding: '0 8px 12px', marginBottom: 0 };
// 헤더 우측 버튼 — disabled 면 MUI 가 pointer-events:none 을 걸어 클릭이 아래 헤더로 빠져 영역이 접힌다.
//   pointer-events 를 되살리면 disabled 버튼이 클릭을 삼켜(브라우저는 disabled 버튼 click 을 발생시키지 않음) 헤더 토글이 안 일어난다.
const HEADER_BUTTON_SX = { '&.Mui-disabled': { pointerEvents: 'auto' } };

export const SampleShipApproval = ({ tabId, title }: PageProps<MENU_ID>) => {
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
  const filters = useSampleShipApprovalStore(s => s.filters);
  const selected = useSampleShipApprovalStore(s => s.selected);
  const aprId = useSampleShipApprovalStore(s => s.aprId);
  const tempAprId = useSampleShipApprovalStore(s => s.tempAprId);
  const inProgressOnly = useSampleShipApprovalStore(s => s.inProgressOnly);
  const staticColumns = useSampleShipApprovalStore(s => s.staticColumns);
  const setTreeFilter = useSampleShipApprovalStore(s => s.setTreeFilter);
  const selectBuild = useSampleShipApprovalStore(s => s.selectBuild);
  const clearBuild = useSampleShipApprovalStore(s => s.clearBuild);
  const selectApproval = useSampleShipApprovalStore(s => s.selectApproval);
  const setTempAprId = useSampleShipApprovalStore(s => s.setTempAprId);
  const refreshSelected = useSampleShipApprovalStore(s => s.refreshSelected);
  const setInProgressOnly = useSampleShipApprovalStore(s => s.setInProgressOnly);
  const fetchStaticColumns = useSampleShipApprovalStore(s => s.fetchStaticColumns);
  const selectNewApproval = useSampleShipApprovalStore(s => s.selectNewApproval);
  const cutoffValue = useSampleShipApprovalStore(s => s.cutoffVerId);
  const setCutoffVerId = useSampleShipApprovalStore(s => s.setCutoffVerId);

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
  // 품의 미선택(aprId null)이면 [2.~5.] 는 빈 상태 — 캐시된 이전 품의 커서를 보이지 않게 한다
  const hasApproval = aprId !== null && !!approvalData;
  const targetRows = useMemo<ShipTargetRow[]>(
    () => (hasApproval ? (approvalData?.data ?? []) : []),
    [hasApproval, approvalData]
  );
  const infoRow: ShipInfoRow | undefined = hasApproval ? approvalData?.mid?.[0] : undefined;
  const reqRowRaw: ReqApprovalRow | undefined = hasApproval ? approvalData?.down?.[0] : undefined;
  // ⭐ 제목 '-' = [결재의뢰 작성] 전 자리표시 (SDM2050 과 같은 규칙) — 제목은 비워 보이고 [5.] 편집·버튼은 잠근다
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

  // ===== 편집 초안 — [2.] 체크 집합 / [3.] 출하 정보 사본 / [4.] 입력값·새 첨부 / [5.] 제목·내용 (서버 커서가 새 단일 원천 — 도착마다 리셋) =====
  const [checked, setChecked] = useState<Set<string>>(() => new Set());
  // [3.] 편집 사본 — 그리드(wijmo)가 행 객체를 직접 고친다 (ShipInfoGrid 주석). 서버 행 도착마다 새 사본
  const [shipRows, setShipRows] = useState<ShipTargetRow[]>([]);
  const [shipDraft, setShipDraft] = useState<ShipDraft>(() => toShipDraft(undefined));
  const [files, setFiles] = useState<ShipFiles>({});
  const [newFiles, setNewFiles] = useState<ApprovalFileRow[]>([]);
  const [busy, setBusy] = useState(false);
  // [4.] 저장된 첨부 중 [×] 로 서버에서 지운 칸 — 재조회 없이 숨긴다 (재조회하면 편집 중인 초안이 리셋된다)
  const [deletedSlots, setDeletedSlots] = useState<Set<AttachSlotKey>>(() => new Set());
  const [reqDraft, setReqDraft] = useState<ReqApprovalDraft>(() => toReqApprovalDraft(undefined));
  // [5.] 제목·내용을 손댄 뒤에는 재조회가 와도 초안을 유지한다 (SDM2050/2060 reqDraftChange 와 같은 규칙).
  //   빌드·품의 전환과 결재의뢰 작성 성공(SP 가 제목·내용을 새로 만든다) 때 해제.
  const reqDraftChangedRef = useRef(false);
  const resetDrafts = useCallback(() => {
    setChecked(initialCheckedMgmtNos(targetRows));
    setShipRows(toShipRows(targetRows));
    setShipDraft(toShipDraft(infoRow));
    setFiles({});
    setDeletedSlots(new Set());
    if (!reqDraftChangedRef.current) setReqDraft(toReqApprovalDraft(reqRow));
  }, [targetRows, infoRow, reqRow]);

  // [4.] 표시용 단건 — 지운 칸의 첨부 Key·이름을 비운다
  const evalInfo = useMemo<ShipInfoRow | undefined>(() => {
    if (!infoRow || deletedSlots.size === 0) return infoRow;
    const next = { ...infoRow };
    ATTACH_SLOTS.forEach(slot => {
      if (!deletedSlots.has(slot.key)) return;
      next[slot.fileIdCol] = '';
      next[slot.fileNmCol] = '';
    });
    return next;
  }, [infoRow, deletedSlots]);
  useEffect(() => {
    resetDrafts();
  }, [resetDrafts]);

  // [3.] 하단 행 = [2.] 체크 관리 No. (그리드 행 순서). 같은 사본 객체라 체크를 바꿔도 편집값이 남는다
  const shipGridRows = useMemo(
    () => shipRows.filter(row => checked.has(toText(row[TARGET_KEY_BINDING]).trim())),
    [shipRows, checked]
  );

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
  const handleShipDraftChange = useCallback((patch: Partial<ShipDraft>) => {
    setShipDraft(prev => ({ ...prev, ...patch }));
  }, []);
  const handleReqDraftChange = useCallback((patch: Partial<ReqApprovalDraft>) => {
    setReqDraft(prev => ({ ...prev, ...patch }));
    reqDraftChangedRef.current = true;
  }, []);

  // 업로드·삭제 공통 — 순차 실행, 성공할 때마다 BE 최신 목록 반영. 실패하면 그 건에서 멈추고 BE 메시지(없으면 저장 실패)
  const runFileChanges = async (changes: (() => Promise<ApprovalFileResult>)[]) => {
    setBusy(true);
    for (const change of changes) {
      const result = await change();
      if (!result.ok) {
        void setAlert({
          type: 'alert',
          content: result.message || t(MSG.SAVE_FAIL, '_저장에 실패하였습니다.'),
        });
        break;
      }
      setNewFiles(result.rows);
    }
    setBusy(false);
  };

  // [4.] 저장된 첨부명 클릭 — 다운로드 (설계서 3.2)
  const handleDownload = useCallback(
    (atchFileId: string, fileName: string) => {
      void downloadAttachFile(ATCH_FILE_DOWNLOAD_URL, atchFileId, fileName).then(r => {
        if (!r.ok)
          void setAlert({
            type: 'alert',
            content: r.message || t(MSG.DOWNLOAD_FAIL, '_첨부파일 다운로드에 실패하였습니다.'),
          });
      });
    },
    [setAlert, t]
  );

  // mount 시 admin 메타 fetch + Tree 조회 (조회 버튼이 없는 화면 — 진입 즉시)
  useEffect(() => {
    void fetchStaticColumns([
      COLUMN_SHEET.APR_LIST,
      COLUMN_SHEET.TARGET,
      COLUMN_SHEET.SAMPLE_SHIP,
      COLUMN_SHEET.USER_LIST,
      COLUMN_SHEET.FILE_LIST,
      COLUMN_SHEET.POP_APPROVER,
      COLUMN_SHEET.POP_NOTIFIER,
    ]);
    setTreeFilter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabId]);

  // 수정 pending — 초안(체크·[3.] 출하 정보·[4.] 입력값·새 첨부·제목·내용)이 서버 값과 다르면 Tree 이동 전에 confirm
  const hasPendingChanges = () =>
    hasApproval &&
    hasShipDraftChanges(
      checked,
      targetRows,
      shipRows,
      shipDraft,
      infoRow,
      Object.keys(files).length > 0,
      reqDraft,
      reqRow
    );
  const confirmPending = async () =>
    !hasPendingChanges() ||
    confirmMsg(MSG.PENDING_SEARCH_CONFIRM, '_수정 중인 내용이 있습니다. 조회하시겠습니까?');

  // ===== Tree 빌드 No. 선택 — process/aprList 필터 확정 (품의 선택 해제) =====
  const handleSelectBuild = (next: SelectedBuild) => {
    if (selected?.dpjtCode === next.dpjtCode && selected?.dpjtBuildNo === next.dpjtBuildNo) return;
    void (async () => {
      if (!(await confirmPending())) return;
      reqDraftChangedRef.current = false;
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
        reqDraftChangedRef.current = false;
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
      shipRows,
      shipDraft,
      infoRow,
      files,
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
      reqDraftChangedRef.current = false;
      setCutoffVerId(value);
    })();
  };
  // 설계서 3.1 — [1.] 에 '작성중' 임시 행(TEMP Key)을 붙이고 그 Key 로 조회
  const handleNewApproval = () => {
    if (!selected) return;
    void (async () => {
      if (!(await confirmPending())) return;
      reqDraftChangedRef.current = false;
      const nextAprId = newTempAprId();
      setTempAprId(nextAprId);
      selectApproval(nextAprId);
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

  const runFileChangesOne = async (changes: Promise<ApprovalFileResult>) => {
    setBusy(true);
    const result = await changes;
    if (!result.ok) {
      void setAlert({
        type: 'alert',
        content: result.message || t(MSG.SAVE_FAIL, '_저장에 실패하였습니다.'),
      });
    }
    setNewFiles(result.rows);
    setBusy(false);
  };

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
    refreshSelected(); // Process 단계 + [1.] 목록 + [2.~5.] 품의 상세 함께 갱신
  };
  // ⭐ 참조 고정 — 팝업이 이 객체로 조회 필터를 만든다 (렌더마다 새 객체면 결재선 조회가 무한 재요청 — SDM2050 2026-09-22 실사고)
  const approvalKey = useMemo<SelectedApproval | null>(
    () => (selected && aprId !== null ? { ...selected, aprId } : null),
    [selected, aprId]
  );

  useEffect(() => {
    setNewFiles([]);
    if (!approvalKey || !aprId) return;
    let alive = true; // 품의를 빨리 바꿔도 이전 품의 응답이 덮지 않게
    void fetchSoltFiles(MENU_ID2050, aprId, approvalKey.dpjtBuildNo).then(result => {
      if (alive && result.ok) setNewFiles(result.rows);
    });
    return () => {
      alive = false;
    };
  }, [aprId, approvalKey]);
  // [4.] 클립으로 고른 파일 — 상한 초과면 알리고 버린다 (SPL1010 과 같은 상한·메시지)
  const handlePickFile = (key: AttachSlotKey, addFile: File[]) => {
    if (!approvalKey || !aprId) return;
    const slot = ATTACH_SLOTS.find(s => s.key === key);
    const slotNo: string = slot?.slotNo ?? '';
    let maxFileName: string = '';
    addFile.some(item => {
      if (isAttachFileTooLarge(item)) {
        maxFileName = item.name;
        return;
      }
    });

    if (maxFileName !== '') {
      void setAlert({
        type: 'alert',
        content:
          maxFileName +
          ' ' +
          t(MSG.FILE_TOO_LARGE, '_첨부 파일 용량 크기가 한도{0}를 초과하였습니다.').replace(
            '{0}',
            `${MAX_ATTACH_FILE_MB}MB`
          ),
      });
      return;
    }

    void runFileChanges(
      addFile.map(
        file => () => uploadSoltFile(MENU_ID2050, aprId, file, slotNo, approvalKey.dpjtBuildNo)
      )
    );
  };

  // ===== [입력정보저장] — 체크 관리 No. + [3.] 출하 정보 + [4.] 입력값 + 새 첨부 저장 (설계서 2.) =====
  const handleSaveInput = () => {
    if (!approvalKey || checkedMgmtNosInOrder(targetRows, checked).length === 0) {
      alertMsg(MSG.NO_SELECTION, '_선택한 항목이 없습니다.');
      return;
    }
    if (findCaretShipText(shipRows, checked) !== null) {
      alertMsg(MSG.SHIP_TEXT_CARET, "_목적지·수신인·비고에는 '^' 문자를 입력할 수 없습니다.");
      return;
    }
    void (async () => {
      const payload = toCreateShipApprovalPayload(targetRows, checked, shipRows, shipDraft, {
        ...approvalKey,
        cutoffVerId: cutoffValue,
        sesDivisionId,
      });
      if (!payload) return;
      const result = await callCreateShipApproval(payload);
      if (result.ok && result.event !== 0) {
        if (isTempAprId(payload.aprId))
          createdFromRef.current = new Set(
            aprListRows.map(row => toText(row[APR_LIST_KEY_BINDING]).trim())
          );
        reqDraftChangedRef.current = false; // SP 가 새로 만든 제목·내용을 보여준다
      }
      if (approvalKey.dpjtBuildNo && result?.aprId && payload.aprId !== result?.aprId) {
        void runFileChangesOne(
          relinkSoltFile(MENU_ID2050, payload.aprId, result?.aprId, approvalKey.dpjtBuildNo)
        );
      }
      applyResult(result);
    })();
  };

  // ===== [결재의뢰 작성] — 입력정보저장으로 생긴 품의의 [5.] 제목·내용 생성 (P_SDM3010_SAVE_APPROVAL_CONTENTS) =====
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
      // 생성된 제목·내용이 [5.] 초안을 덮도록 편집 표시 해제
      if (result.ok && result.event !== 0) reqDraftChangedRef.current = false;
      applyResult(result);
    })();
  };

  // ===== [4.] 첨부 [×] — 새로 고른 파일은 선택만 취소 / 저장된 첨부는 삭제 SP 후 그 칸만 숨긴다 (재조회 시 초안 리셋 방지) =====
  const handleDeleteFile = (slotNo: string, id: string) => {
    if (!approvalKey || !aprId) return;
    void runFileChangesOne(deleteSoltFile(MENU_ID2050, aprId, approvalKey.dpjtBuildNo, slotNo, id));
  };
  /*
  const handleDeleteFile = (key: AttachSlotKey, index: number) => {
    if (files[key]) {
      const fileRows: File[] = files[key].filter((_, indexRow) => indexRow !== index);
      setFiles(prev => ({ ...prev, [key]: fileRows }));
      // setFiles(prev => {
      //   const next = { ...prev };
      //   delete next[key];
      //   return next;
      // });
      return;
    }
    const slot = ATTACH_SLOTS.find(s => s.key === key);
    const atchFileId = slot ? toText(infoRow?.[slot.fileIdCol]).trim() : '';
    if (!approvalKey || !slot || atchFileId === '') return;
    void (async () => {
      if (!(await confirmMsg(MSG.DELETE_CONFIRM, '_삭제 하시겠습니까?'))) return;
      const result = await callDeleteAtchFile({
        aprId: approvalKey.aprId,
        dpjtBuildNo: approvalKey.dpjtBuildNo,
        atchSlot: slot.slotNo,
        atchFileId,
        sesDivisionId,
      });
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
      setDeletedSlots(prev => new Set(prev).add(key));
    })();
  };
  */

  // ===== [임시저장] / [결재요청] / [취소] — 공용 SP (키 스칼라 + [5.] 제목·내용 초안) =====
  const handleTempSave = () => {
    if (!approvalKey) {
      alertMsg(MSG.NO_SELECTION, '_선택한 항목이 없습니다.');
      return;
    }

    void (async () => {
      if (!(await confirmMsg(MSG.SAVE_CONFIRM, '_저장 하시겠습니까?'))) return;
      applyResult(
        await callSaveApproval(APPROVAL_MENU_ID, {
          ...approvalKey,
          apprTitle: reqDraft.aprTitNm,
          formEditorData: reqDraft.ctn,
          sesDivisionId,
        })
      );
    })();
  };

  // [결재요청] = 임시저장(제목·내용 반영) 성공 후 결재요청 (SDM2050/2060 과 같은 순서)
  const handleRequest = () => {
    if (!approvalKey) {
      alertMsg(MSG.NO_SELECTION, '_선택한 항목이 없습니다.');
      return;
    }
    void (async () => {
      if (!(await confirmMsg(MSG.SAVE_CONFIRM, '_저장 하시겠습니까?'))) return;
      const keyPayload = {
        ...approvalKey,
        apprTitle: reqDraft.aprTitNm,
        formEditorData: reqDraft.ctn,
        sesDivisionId,
      };
      const saved = await callSaveApproval(APPROVAL_MENU_ID, keyPayload);
      if (!saved.ok || saved.event === 0) {
        applyResult(saved);
        return;
      }
      applyResult(await callRequestApproval(APPROVAL_MENU_ID, keyPayload));
    })();
  };

  const handleCancel = () => {
    if (!approvalKey) {
      alertMsg(MSG.NO_SELECTION, '_선택한 항목이 없습니다.');
      return;
    }
    void (async () => {
      if (!(await confirmMsg(MSG.CANCEL_CONFIRM, '_삭제 하시겠습니까?'))) return;
      applyResult(await callCancelApproval(APPROVAL_MENU_ID, { ...approvalKey, sesDivisionId }));
    })();
  };

  // ===== 팝업 =====
  const [approverOpen, setApproverOpen] = useState(false);
  const [notifierOpen, setNotifierOpen] = useState(false);
  const handlePopupSaved = () => refreshSelected();

  // ⭐ 빌드 권한 (aprList / approval 커서 DPJT_AUTH_TYPE — lib/sampleAuth):
  //   ADMIN/WRITE = 전부 가능 / READ = 조회 전용 → 버튼은 보이되 disabled, 체크·[3.]·[4.] 입력·제목·내용 잠금.
  //   품의 0건 빌드(aprList 빈 커서)는 Tree 빌드 행 DPJT_AUTH_TYPE 으로 판정 — [신규품의 작성] 활성
  const authType =
    aprListRows[0]?.DPJT_AUTH_TYPE ??
    targetRows[0]?.DPJT_AUTH_TYPE ??
    infoRow?.DPJT_AUTH_TYPE ??
    treeRows.find(row => toText(row.DPJT_BUILD_NO) === selected?.dpjtBuildNo)?.DPJT_AUTH_TYPE;
  const authEditable = isSampleAuthEditable(authType);
  const canNew = !!selected && authEditable;
  const canEditApproval = hasApproval && authEditable;
  // 작성중 품의(신규품의 임시 행 포함)만 [2.]~[4.] 편집 · [5.] 제목·내용 편집 + 하단 버튼 활성
  const aprStatId = toText(
    listRows.find(row => toText(row[APR_LIST_KEY_BINDING]).trim() === aprId)?.APR_STAT_ID
  );
  const canEditDraft = canEditApproval && EDITABLE_APR_STATS.has(aprStatId);
  // [5.] 제목·내용 편집 + 결재자/통보자 지정 = [결재의뢰 작성] 후 (입력정보저장만 한 '-' 제목 품의는 잠금)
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
          <SampleProcessFlow rows={processRows} build={selected ?? undefined} />
          {/* 우측 스크롤 1개 — [1.]~[5.] 영역 (설계서 레이아웃). 영역마다 lges Accordion — 좌측 화살표로 접기/펼치기,
              헤더 우측 버튼은 클릭이 헤더 토글로 번지지 않게 stopPropagation */}
          <div className={styles.scroll}>
            <Accordion
              status={sectionStatus('list')}
              onChange={handleSectionChange('list')}
              sx={SECTION_SX}
            >
              <AccordionHeader
                title={`1. ${t(LBL.APR_LIST_TITLE, '_출하품의 목록')}`}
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
                <ShipDemandForm info={infoRow} />
                <div className={styles.shipGrid}>
                  <ShipInfoGrid
                    rows={shipGridRows}
                    staticColumns={staticColumns[COLUMN_SHEET.SAMPLE_SHIP]}
                    canEdit={canEditDraft}
                  />
                </div>
              </AccordionBody>
            </Accordion>

            <Accordion
              status={sectionStatus('eval')}
              onChange={handleSectionChange('eval')}
              sx={SECTION_SX}
            >
              <AccordionHeader title={`4. ${t(LBL.SHIP_EVAL_RESULT, '_출하 평가 결과')}`} />
              <AccordionBody sx={SECTION_BODY_SX}>
                <ShipEvalForm
                  info={evalInfo}
                  draft={shipDraft}
                  files={files}
                  newFiles={newFiles}
                  onDraftChange={handleShipDraftChange}
                  onPickFile={handlePickFile}
                  onDownload={handleDownload}
                  onDeleteFile={handleDeleteFile}
                  canEdit={canEditDraft}
                />
              </AccordionBody>
            </Accordion>

            {/* [4.]/[5.] 사이 구분선 + 우측 [입력정보저장] */}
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
                title={`5. ${t(LBL.REQ_TITLE, '_결재의뢰')}`}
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
                  menuId={APPROVAL_MENU_ID}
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
        menuId={APPROVAL_MENU_ID}
        open={approverOpen}
        target={approvalKey}
        staticColumns={staticColumns[COLUMN_SHEET.POP_APPROVER]}
        onClose={() => setApproverOpen(false)}
        onSaved={handlePopupSaved}
      />
      <NotifierPopup
        menuId={APPROVAL_MENU_ID}
        open={notifierOpen}
        target={approvalKey}
        staticColumns={staticColumns[COLUMN_SHEET.POP_NOTIFIER]}
        onClose={() => setNotifierOpen(false)}
        onSaved={handlePopupSaved}
      />
    </>
  );
};
