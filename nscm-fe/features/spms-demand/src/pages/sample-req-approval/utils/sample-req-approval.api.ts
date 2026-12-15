// ⭐ SDM2050 — [입력정보저장](CREATE) / [결재의뢰 작성](aprContents CREATE) call-proc. 임시저장·결재요청·취소·팝업 저장은 공용 (components/sample-approval/sampleApproval.api).
//   ⚠ SP 실측 (sdm2050/SDM2050_PKG.txt 2026-11-02): SAVE_CREATE_APPROVAL 은 P_ACTIVE_FLAG / P_DPJT_MGMT_NO 를 '^' 로 split 하고
//     리스트에 없는 관리 No. 는 DELETE 한다 — 체크된 관리 No. 만 보낸다 (설계서 "Checked 전체"). 제목·내용은 '-' / '' 로 둔다.
//     SAVE_APPROVAL_CONTENTS 는 저장된 품의 Key 로 제목·내용을 생성한다.
import {
  callApprovalProc,
  type CallProcResult,
} from '../../../components/sample-approval/sampleApproval.api';
import {
  APPROVAL_BTN,
  APPROVAL_SHEETS,
} from '../../../components/sample-approval/sampleApproval.constants';
import { MENU_ID } from '../sample-req-approval.constants';

/** 입력정보저장 payload — P_SDM2050_SAVE_CREATE_APPROVAL IN (PROC_M COL_NM camelCase 1:1) */
export interface CreateApprovalPayload {
  activeFlag: string; // 1 P_ACTIVE_FLAG — 체크 행 수만큼 'M' 를 '^' 조인
  aprId: string; // 2 P_APR_ID — 품의 Key ('TEMP…' = 신규)
  dpjtCode: string; // 3 P_DPJT_CODE (Tree 선택)
  dpjtBuildNo: string; // 4 P_DPJT_BUILD_NO (Tree 선택)
  dpjtMgmtNo: string; // 5 P_DPJT_MGMT_NO — 체크 관리 No. '^' 조인
  devSpCd: string; // 6 P_DEV_SP_CD — 당사 개발단계
  custDevSpCd: string; // 7 P_CUST_DEV_SP_CD — 고객 개발단계
  etcMatr: string; // 8 P_ETC_MATR — 기타사항
  cutoffVerId: string; // 9 P_CUTOFF_VER_ID — Cutoff 라디오 ISO_YYYYWW
  sesDivisionId: string; // 10 P_SES_DIVISION_ID
}

export const callCreateApproval = (payload: CreateApprovalPayload): Promise<CallProcResult> =>
  callApprovalProc(MENU_ID, APPROVAL_SHEETS.APPROVAL, APPROVAL_BTN.CREATE, { ...payload });

/** 결재의뢰 작성 payload — P_SDM2050_SAVE_APPROVAL_CONTENTS IN (sesUserId 는 BE 자동주입) */
export interface ApprovalContentsPayload {
  aprId: string; // 1 P_APR_ID — 서버에 저장된 품의 Key (TEMP 불가)
  dpjtCode: string; // 2 P_DPJT_CODE
  dpjtBuildNo: string; // 3 P_DPJT_BUILD_NO
  cutoffVerId: string; // 4 P_CUTOFF_VER_ID — Cutoff 라디오 ISO_YYYYWW
  sesDivisionId: string; // 5 P_SES_DIVISION_ID
}

export const callCreateApprovalContents = (
  payload: ApprovalContentsPayload
): Promise<CallProcResult> =>
  callApprovalProc(MENU_ID, APPROVAL_SHEETS.APR_CONTENTS, APPROVAL_BTN.CREATE, { ...payload });
