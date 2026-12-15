// ⭐ SDM2060 — [입력정보저장](approval/CREATE) / [결재의뢰 작성](aprContents/CREATE) call-proc. 임시저장·결재요청·취소·팝업 저장은 공용
//   (components/sample-approval/sampleApproval.api — SP 는 PKG_SDM2050, sdm2060/sql/01 이 SDM2060 메뉴 시트에 배선).
//   [결재의뢰 작성] = PKG_SDM2060.P_SDM2060_SAVE_APPROVAL_CONTENTS (sdm2060/sql/06 배선, 2026-11-02 분리).
//   ⚠ SP 실측 (sdm2060/SDM2060_PKG.txt P_SDM2060_SAVE_CREATE_APPROVAL):
//     - P_ACTIVE_FLAG / P_DPJT_MGMT_NO / P_CUST_EVAL_ITEM / P_SAMPLE_PROCESS_TYPE / P_PROCESS_PLAN_DATE / P_PIC_USER_ID 를 전부
//       UF_FX_STRING_SPLIT(…, ',') 로 나눠 **NR(순번)으로 INNER JOIN** 한다 — 6개 리스트의 토큰 수·순서가 같아야 한다.
//       빈 값은 ' '(공백 1칸) 센티널로 자리를 지킨다 (빈 토큰을 건너뛰는 split 이면 행이 밀린다 — lib/bulk-save 와 같은 이유).
//     - P_DEV_SP_CD / P_CUST_DEV_SP_CD / P_ETC_MATR 는 REGEXP_SUBSTR '[^\^]+' 첫 토큰 — 스칼라로 보낸다.
import {
  callApprovalProc,
  type CallProcResult,
} from '../../../components/sample-approval/sampleApproval.api';
import {
  APPROVAL_BTN,
  APPROVAL_SHEETS,
} from '../../../components/sample-approval/sampleApproval.constants';
import { MENU_ID } from '../sample-prod-approval.constants';

/** 입력정보저장 payload — P_SDM2060_SAVE_CREATE_APPROVAL IN (PROC_M COL_NM camelCase 1:1) */
export interface CreateProdApprovalPayload {
  activeFlag: string; // 1 P_ACTIVE_FLAG — 체크 행 수만큼 'M' 를 ',' 조인
  aprId: string; // 2 P_APR_ID — 품의 Key ('TEMP…' = 신규 → SP 채번)
  dpjtCode: string; // 3 P_DPJT_CODE (Tree 선택)
  dpjtBuildNo: string; // 4 P_DPJT_BUILD_NO (Tree 선택)
  dpjtMgmtNo: string; // 5 P_DPJT_MGMT_NO — 체크 관리 No. ',' 조인
  devSpCd: string; // 6 P_DEV_SP_CD — 당사 개발단계 (스칼라)
  custDevSpCd: string; // 7 P_CUST_DEV_SP_CD — 고객 개발단계 (스칼라)
  etcMatr: string; // 8 P_ETC_MATR — 기타사항 (스칼라)
  custEvalItem: string; // 9 P_CUST_EVAL_ITEM — 행별 고객 평가 예정 항목 ',' 조인
  sampleProcessType: string; // 10 P_SAMPLE_PROCESS_TYPE — 행별 처리 유형 ',' 조인
  processPlanDate: string; // 11 P_PROCESS_PLAN_DATE — 행별 처리 예정일 'YYYY-MM-DD' ',' 조인
  picUserId: string; // 12 P_PIC_USER_ID — 행별 관리자 담당자 ID ',' 조인
  cutoffVerId: string; // 13 P_CUTOFF_VER_ID — Cutoff 라디오 ISO_YYYYWW
  sesDivisionId: string; // 14 P_SES_DIVISION_ID
}

export const callCreateProdApproval = (
  payload: CreateProdApprovalPayload
): Promise<CallProcResult> =>
  callApprovalProc(MENU_ID, APPROVAL_SHEETS.APPROVAL, APPROVAL_BTN.CREATE, { ...payload });

/** 결재의뢰 작성 payload — P_SDM2060_SAVE_APPROVAL_CONTENTS IN (sesUserId 는 BE 자동주입) */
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
  callApprovalProc(MENU_ID, APPROVAL_SHEETS.APR_CONTENTS, APPROVAL_BTN.CREATE, { ...payload });
