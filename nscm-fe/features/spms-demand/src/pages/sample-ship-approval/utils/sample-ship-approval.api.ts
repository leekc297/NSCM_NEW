// ⭐ SDM3010 — [입력정보저장](approval/CREATE) / [결재의뢰 작성](aprContents/CREATE) call-proc + 첨부 다운로드 경로·삭제.
//   임시저장·결재요청·취소·팝업 저장은 공용 (components/sample-approval/sampleApproval.api — SP 는 PKG_SDM2050, sdm3010/sql/01 배선).
//   [결재의뢰 작성] = PKG_SDM3010.P_SDM3010_SAVE_APPROVAL_CONTENTS (sdm3010/sql/06 배선, 2026-11-02 분리).
//   첨부 삭제 = PKG_SDM3010.P_SDM3010_DELETE_ATCH_FILE (sdm3010/sql/07 — 품의 칸의 첨부 Key 만 비운다).
//   ⚠ SP 실측 (sdm3010/SDM3010_PKG.txt P_SDM3010_SAVE_CREATE_APPROVAL):
//     - P_ACTIVE_FLAG / P_DPJT_MGMT_NO + [3.] 출하 정보 9종(P_SHIP_QTY~P_NOTE)을 전부 UF_FX_STRING_SPLIT(…, '^') 후
//       **NR 로 INNER JOIN** 해 관리 No. 별 AMN MERGE (PKG 2026-10-27) — 11개 리스트의 토큰 수·순서가 같아야 한다.
//       빈 값은 ' '(공백 1칸) 센티널로 자리를 지킨다 (SDM2060 과 같은 처방). ETD/ETA = TO_DATE('-'·'.' 제거, 'YYYYMMDD'),
//       SHIP_QTY = TO_NUMBER(DEFAULT 0 ON CONVERSION ERROR).
//     - [4.] 내용·첨부·검사결과는 스칼라 그대로 ABD MERGE.
//     - 첨부 *_ATCH 는 CLOB(base64) — 값이 있을 때만 PKG_SPL1010.F_INSERT_FILE_KDN 으로 새 첨부를 만들고, 비면(NULL) 기존 첨부 유지.
//       설계서 "첨부파일 변경이 없으면 첨부파일 정보는 NULL 로 호출" → 새 파일 없는 칸은 이름·본문 모두 ''.
import {
  callApprovalProc,
  type CallProcResult,
} from '../../../components/sample-approval/sampleApproval.api';
import {
  APPROVAL_BTN,
  APPROVAL_SHEETS,
} from '../../../components/sample-approval/sampleApproval.constants';
import {
  APPROVAL_MENU_ID,
  ATCH_FILE_DELETE_BTN,
  ATCH_FILE_DOWNLOAD_BTN,
  ATCH_FILE_SHEET,
  MENU_ID,
} from '../sample-ship-approval.constants';

/** 입력정보저장 payload — P_SDM3010_SAVE_CREATE_APPROVAL IN (PROC_M COL_NM camelCase 1:1, sdm3010/sql/02) */
export interface CreateShipApprovalPayload {
  activeFlag: string; // 1 P_ACTIVE_FLAG — 체크 행 수만큼 'M' 를 '^' 조인
  aprId: string; // 2 P_APR_ID — 품의 Key ('TEMP…' = 신규 → SP 채번 'REQ_SHIP_<빌드>_<seq>')
  dpjtCode: string; // 3 P_DPJT_CODE (Tree 선택)
  dpjtBuildNo: string; // 4 P_DPJT_BUILD_NO (Tree 선택)
  dpjtMgmtNo: string; // 5 P_DPJT_MGMT_NO — 체크 관리 No. '^' 조인
  shipQty: string; // 6 P_SHIP_QTY — 행별 수량 '^' 조인
  packType: string; // 7 P_PACK_TYPE — 행별 포장방법 '^' 조인
  transType: string; // 8 P_TRANS_TYPE — 행별 운송방법 '^' 조인
  shipSite: string; // 9 P_SHIP_SITE — 행별 출하처 목적지 '^' 조인
  shipRcvUser: string; // 10 P_SHIP_RCV_USER — 행별 출하처 수신인 '^' 조인
  etd: string; // 11 P_ETD — 행별 'YYYY-MM-DD' '^' 조인
  eta: string; // 12 P_ETA — 행별 'YYYY-MM-DD' '^' 조인
  paidType: string; // 13 P_PAID_TYPE — 행별 유/무상 '^' 조인
  note: string; // 14 P_NOTE — 행별 비고 '^' 조인
  shipEvalResult: string; // 15 P_SHIP_EVAL_RESULT
  shipEvalResultANm: string; // 16 P_SHIP_EVAL_RESULT_A_NM — 새 첨부 파일명 ('' = 변경 없음)
  shipEvalResultAtch: string; // 17 P_SHIP_EVAL_RESULT_ATCH (CLOB base64)
  preTestPlan: string; // 18 P_PRE_TEST_PLAN
  preTestPlanANm: string; // 19 P_PRE_TEST_PLAN_A_NM
  preTestPlanAtch: string; // 20 P_PRE_TEST_PLAN_ATCH (CLOB)
  checkList: string; // 21 P_CHECK_LIST
  checkListANm: string; // 22 P_CHECK_LIST_A_NM
  checkListAtch: string; // 23 P_CHECK_LIST_ATCH (CLOB)
  sampleTestFlag: string; // 24 P_SAMPLE_TEST_FLAG — PASS / FAIL
  etcMemo: string; // 25 P_ETC_MEMO — 기타 (Issue 등)
  etcMemoANm: string; // 26 P_ETC_MEMO_A_NM
  etcMemoAtch: string; // 27 P_ETC_MEMO_ATCH (CLOB)
  cutoffVerId: string; // 28 P_CUTOFF_VER_ID — Cutoff 라디오 ISO_YYYYWW
  sesDivisionId: string; // 29 P_SES_DIVISION_ID
}

export const callCreateShipApproval = (
  payload: CreateShipApprovalPayload
): Promise<CallProcResult> =>
  callApprovalProc(APPROVAL_MENU_ID, APPROVAL_SHEETS.APPROVAL, APPROVAL_BTN.CREATE, {
    ...payload,
  });

/** 결재의뢰 작성 payload — P_SDM3010_SAVE_APPROVAL_CONTENTS IN (sesUserId 는 BE 자동주입) */
export interface ApprovalContentsPayload {
  aprId: string; // 1 P_APR_ID — 입력정보저장으로 서버에 생긴 품의 Key (TEMP 불가)
  dpjtCode: string; // 2 P_DPJT_CODE
  dpjtBuildNo: string; // 3 P_DPJT_BUILD_NO
  cutoffVerId: string; // 4 P_CUTOFF_VER_ID — Cutoff 라디오 ISO_YYYYWW
  sesDivisionId: string; // 5 P_SES_DIVISION_ID
}

export const callCreateApprovalContents = (
  payload: ApprovalContentsPayload
): Promise<CallProcResult> =>
  callApprovalProc(APPROVAL_MENU_ID, APPROVAL_SHEETS.APR_CONTENTS, APPROVAL_BTN.CREATE, {
    ...payload,
  });

/** 첨부 삭제 payload — P_SDM3010_DELETE_ATCH_FILE IN (sdm3010/sql/07) */
export interface DeleteAtchFilePayload {
  aprId: string; // 1 P_APR_ID
  dpjtBuildNo: string; // 2 P_DPJT_BUILD_NO
  atchSlot: string; // 3 P_ATCH_SLOT — '01'~'04' (ATTACH_SLOTS slotNo)
  atchFileId: string; // 4 P_ATCH_FILE_ID — 화면에 보이는 첨부 Key (그 사이 바뀌었으면 SP 가 0건 처리)
  sesDivisionId: string; // 5 P_SES_DIVISION_ID
}

// 시트 'atchFile' 은 APPROVAL_SHEETS 밖이라 공용 callApprovalProc 타입에 맞춰 캐스팅 (런타임은 경로 문자열)
export const callDeleteAtchFile = (payload: DeleteAtchFilePayload): Promise<CallProcResult> =>
  callApprovalProc(
    APPROVAL_MENU_ID,
    ATCH_FILE_SHEET as unknown as APPROVAL_SHEETS,
    ATCH_FILE_DELETE_BTN,
    { ...payload }
  );

/** 첨부 다운로드 call-proc 경로 — lib/attach-file downloadAttachFile 에 넘긴다 */
export const ATCH_FILE_DOWNLOAD_URL = `/${MENU_ID}/${ATCH_FILE_SHEET}/${ATCH_FILE_DOWNLOAD_BTN}/call-proc`;
