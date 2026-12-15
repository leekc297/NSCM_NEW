// ⭐ SDM 샘플 품의 공용 — call-proc 직접 호출 헬퍼 (SAVE / REQUEST / CANCEL + 팝업 결재선·결재선명·통보선 저장).
//   menuId 를 받아 화면(SDM2050 / SDM2060) 메뉴의 시트·버튼으로 보낸다 — SP 는 두 화면 모두 PKG_SDM2050 (각 화면 sql/01 배선).
//   결재의뢰 작성(CREATE)은 화면마다 IN 이 달라 각 화면 api 가 callApprovalProc 로 보낸다.
//   성공판정 = parseCallProcResult 공통 (CODE 이름 '0' + EVENT 처리건수. EVENT 0 = 성공 토스트 금지).
//   세션 규약 (BE NDaoInterface 실측): sesUserId 만 BE 자동주입 — sesDivisionId 는 FE 세션값 전달.
//   ⚠ SP 실측 (sdm2050/SDM2050_PKG.txt):
//     - SAVE_SAMPLE_REQ_APPROVAL(임시저장) / CNF_SAMPLE_REQ_APPROVAL(결재요청) = 키 스칼라 + 제목/내용 (PKG 2026-10-02 P_APPR_TITLE / P_FORM_EDITOR_DATA).
//     - SAVE_APPROVAL_LINE / SAVE_NOTIFIER_LINE / SAVE_APPROVAL_LINE_LIST — 행 컬럼(activeFlag/userId/aprOrd/aprDivs)은
//       SPMS 표준 '^' 벌크 1건으로 보낸다 (lib/bulk-save 규약).
import { apiClient } from '@foundation/apis';
import type { ApiResponse } from '@foundation/models';

import type { DownloadResult } from '../../lib/attach-file';
import { extractRows, type CallProcResult, parseCallProcResult, toText } from '../../lib/call-proc';

import {
  APPROVAL_BTN,
  APPROVAL_SHEETS,
  type SampleApprovalMenuId,
  type PicUserMenuId,
} from './sampleApproval.constants';
import type { ApprovalFileRow } from './sampleApproval.types';

export type { CallProcResult } from '../../lib/call-proc';

export const callApprovalProc = async (
  menuId: SampleApprovalMenuId,
  sheet: APPROVAL_SHEETS,
  btnCd: string,
  payload: Record<string, string>
): Promise<CallProcResult> => {
  const res = await apiClient.post<Record<string, unknown>>(
    `/${menuId}/${sheet}/${btnCd}/call-proc`,
    payload
  );
  return parseCallProcResult(res.status, res.data);
};

export interface SaveSampleDemandResult extends CallProcResult {
  missAuth: string;
  missAuthUser: string;
}

export const callRequestPicUserProc = async (
  menuId: PicUserMenuId,
  sheet: APPROVAL_SHEETS,
  btnCd: string,
  payload: Record<string, string>
): Promise<SaveSampleDemandResult> => {
  const res = await apiClient.post<Record<string, unknown>>(
    `/${menuId}/${sheet}/${btnCd}/call-proc`,
    payload
  );
  const first = extractRows(res.data)?.[0];
  return {
    ...parseCallProcResult(res.status, res.data),
    missAuth: toText(first?.MISS_AUTH),
    missAuthUser: toText(first?.MISS_AUTH_USER),
  };
};

/** 임시저장 / 결재요청 payload — P_SDM2050_SAVE_SAMPLE_REQ_APPROVAL / P_SDM2050_CNF_SAMPLE_REQ_APPROVAL IN (스칼라) */
export interface ApprovalKeyPayload {
  dpjtCode: string; // 1 P_DPJT_CODE
  dpjtBuildNo: string; // 2 P_DPJT_BUILD_NO
  aprId: string; // 3 P_APR_ID
  apprTitle: string; // 4 P_APPR_TITLE — [결재의뢰] 제목
  formEditorData: string; // 5 P_FORM_EDITOR_DATA — [결재의뢰] 내용
  sesDivisionId: string; // 6 P_SES_DIVISION_ID
}

export const callSaveApproval = (
  menuId: SampleApprovalMenuId,
  payload: ApprovalKeyPayload
): Promise<CallProcResult> =>
  callApprovalProc(menuId, APPROVAL_SHEETS.APPROVAL, APPROVAL_BTN.SAVE, { ...payload });

// 결재요청 = 버튼 SP(CNF) + 전자결재 전송을 BE 한 곳에서 (/approval-request — 전송 실패 시 BE 가 TEMP 복구).
//   요청 본문·버튼 권한·응답 형태는 call-proc 와 같다.
export const callRequestApproval = async (
  menuId: SampleApprovalMenuId,
  payload: ApprovalKeyPayload
): Promise<CallProcResult> => {
  const res = await apiClient.post<Record<string, unknown>>(
    `/${menuId}/${APPROVAL_SHEETS.APPROVAL}/${APPROVAL_BTN.REQUEST}/approval-request`,
    { ...payload }
  );
  return parseCallProcResult(res.status, res.data);
};

/** 취소 payload — P_SDM2050_CANCEL_REQ_APPROVAL IN (스칼라 — SP 가 APR_STAT_ID 'TEMP' 품의만 삭제) */
export interface CancelApprovalPayload {
  dpjtCode: string; // 1 P_DPJT_CODE
  dpjtBuildNo: string; // 2 P_DPJT_BUILD_NO
  aprId: string; // 3 P_APR_ID
  sesDivisionId: string; // 4 P_SES_DIVISION_ID
}

export const callCancelApproval = (
  menuId: SampleApprovalMenuId,
  payload: CancelApprovalPayload
): Promise<CallProcResult> =>
  callApprovalProc(menuId, APPROVAL_SHEETS.APPROVAL, APPROVAL_BTN.CANCEL, { ...payload });

/** 결재선 / 통보선 저장 payload — P_SDM2050_SAVE_APPROVAL_LINE / P_SDM2050_SAVE_NOTIFIER_LINE IN (행 컬럼 '^' 벌크) */
export interface ApprovalLinePayload {
  activeFlag: string; // 1 P_ACTIVE_FLAG '^' — 행마다 'I' (전체 재등록 계약 — SP 가 삭제 후 등록)
  dpjtCode: string; // 2 P_DPJT_CODE — 스칼라
  dpjtBuildNo: string; // 3 P_DPJT_BUILD_NO — 스칼라
  aprId: string; // 4 P_APR_ID — 스칼라
  userId: string; // 5 P_USER_ID '^'
  aprOrd: string; // 6 P_APR_ORD '^' (기안 / 1..n / 최종)
  aprDivs: string; // 7 P_APR_DIVS '^' (기안 / 결재방법 코드 / NOTI)
  sesDivisionId: string; // 8 P_SES_DIVISION_ID
}

export interface ApprovalLinePayload {
  activeFlag: string; // 1 P_ACTIVE_FLAG '^' — 행마다 'I' (전체 재등록 계약 — SP 가 삭제 후 등록)
  dpjtCode: string; // 2 P_DPJT_CODE — 스칼라
  dpjtBuildNo: string; // 3 P_DPJT_BUILD_NO — 스칼라
  aprId: string; // 4 P_APR_ID — 스칼라
  userId: string; // 5 P_USER_ID '^'
  aprOrd: string; // 6 P_APR_ORD '^' (기안 / 1..n / 최종)
  aprDivs: string; // 7 P_APR_DIVS '^' (기안 / 결재방법 코드 / NOTI)
  sesDivisionId: string; // 8 P_SES_DIVISION_ID
}

export interface PicUserIdPayload {
  dpjtKey: string; // 2 P_DPJT_CODE — 스칼라
  dpjtBuildNo: string; // 3 P_DPJT_BUILD_NO — 스칼라
  dpjtBuildProcess: string; // 4 P_APR_ID — 스칼라
  picUserId: string; // 5 P_USER_ID ','
  sesDivisionId: string; // 8 P_SES_DIVISION_ID
}

export const callSaveApprovalLine = (
  menuId: SampleApprovalMenuId,
  payload: ApprovalLinePayload
): Promise<CallProcResult> =>
  callApprovalProc(menuId, APPROVAL_SHEETS.APR_LINE, APPROVAL_BTN.SAVE, { ...payload });

export const callSaveNotifierLine = (
  menuId: SampleApprovalMenuId,
  payload: ApprovalLinePayload
): Promise<CallProcResult> =>
  callApprovalProc(menuId, APPROVAL_SHEETS.NOTI_LINE, APPROVAL_BTN.SAVE, { ...payload });

export const callSavePicUserId = (
  menuId: PicUserMenuId,
  payload: PicUserIdPayload
): Promise<SaveSampleDemandResult> =>
  callRequestPicUserProc(menuId, APPROVAL_SHEETS.POPPIC, APPROVAL_BTN.SAVE, { ...payload });

/** 결재선명 저장 payload — P_SDM2050_SAVE_APPROVAL_LINE_LIST IN (행 컬럼 '^' 벌크) */
export interface ApprovalLineListPayload {
  activeFlag: string; // 1 P_ACTIVE_FLAG '^' — 'I' 저장
  aprLnNm: string; // 2 P_APR_LN_NM — 스칼라 (결재선명)
  userId: string; // 3 P_USER_ID '^'
  aprOrd: string; // 4 P_APR_ORD '^'
  aprDivs: string; // 5 P_APR_DIVS '^'
  sesDivisionId: string; // 6 P_SES_DIVISION_ID
}

export const callSaveApprovalLineList = (
  menuId: SampleApprovalMenuId,
  payload: ApprovalLineListPayload
): Promise<CallProcResult> =>
  callApprovalProc(menuId, APPROVAL_SHEETS.APR_LINE_LIST, APPROVAL_BTN.SAVE, { ...payload });

/** 사용자 결재선 삭제 payload — P_SDM2050_DELETE_APPROVAL_LINE_LIST IN (세션 사용자의 결재선 코드 1건) */
export interface DeleteApprovalLineListPayload {
  aprLnCd: string; // 1 P_APR_LN_CD — 사용자 결재선 콤보 값
  sesDivisionId: string; // 2 P_SES_DIVISION_ID
}

export const callDeleteApprovalLineList = (
  menuId: SampleApprovalMenuId,
  payload: DeleteApprovalLineListPayload
): Promise<CallProcResult> =>
  callApprovalProc(menuId, APPROVAL_SHEETS.APR_LINE_LIST, APPROVAL_BTN.DELETE, { ...payload });

// ===== [결재의뢰] 첨부 — BE /approval-file (call-proc 아님, PKG 무수정) =====
//   파일 = SPMS_ATCH_FILE_MST, 품의 연결 = SPMS_PROJECT_APPROVAL.FILE_LINK_URL ';' 목록 (결재요청 때 전자결재 FILE_LINK_* 로 나간다).
//   버튼 권한은 BE 가 정한다 — 목록·다운로드 = approval 시트 SEARCH, 업로드·삭제 = SAVE (작성중 품의만).
//   apiClient: 403/500 = resolve(status), BE code≠0·404·네트워크 = throw — 둘 다 실패로 돌려준다.
const approvalFileUrl = (menuId: SampleApprovalMenuId) =>
  `/${menuId}/${APPROVAL_SHEETS.APPROVAL}/approval-file`;

const approvalSoltFileUrl = (menuId: SampleApprovalMenuId) =>
  `/${menuId}/${APPROVAL_SHEETS.APPROVAL}/approval-file/slot`;

/** 첨부 목록 결과 — 업로드·삭제도 성공하면 BE 가 최신 목록을 돌려준다 */
export interface ApprovalFileResult {
  ok: boolean;
  rows: ApprovalFileRow[];
  message?: string;
}

const toFileResult = async (
  request: Promise<{ status: number; data: ApiResponse<ApprovalFileRow[]> }>
): Promise<ApprovalFileResult> => {
  try {
    const { status, data } = await request;
    return status < 400 && Array.isArray(data?.result)
      ? { ok: true, rows: data.result }
      : { ok: false, rows: [], message: data?.message };
  } catch (e) {
    return { ok: false, rows: [], message: (e as Error).message };
  }
};

export const fetchSoltFiles = (menuId: SampleApprovalMenuId, aprId: string, dpjtBuildNo: string) =>
  toFileResult(
    apiClient.get<ApprovalFileRow[]>(approvalSoltFileUrl(menuId), { aprId, dpjtBuildNo })
  );

export const uploadSoltFile = (
  menuId: SampleApprovalMenuId,
  aprId: string,
  file: File,
  slot: string,
  dpjtBuildNo: string
) => {
  const form = new FormData();
  form.append('aprId', aprId);
  form.append('file', file);
  form.append('slot', slot);
  form.append('dpjtBuildNo', dpjtBuildNo);
  return toFileResult(apiClient.post<ApprovalFileRow[]>(approvalSoltFileUrl(menuId), form));
};

export const deleteSoltFile = (
  menuId: SampleApprovalMenuId,
  aprId: string,
  dpjtBuildNo: string,
  slot: string,
  atchFileId: string
) =>
  toFileResult(
    apiClient.post<ApprovalFileRow[]>(`${approvalSoltFileUrl(menuId)}/delete`, {
      aprId,
      dpjtBuildNo,
      slot,
      atchFileId,
    })
  );
export const relinkSoltFile = (
  menuId: SampleApprovalMenuId,
  tempAprId: string,
  aprId: string,
  dpjtBuildNo: string
) =>
  toFileResult(
    apiClient.post<ApprovalFileRow[]>(`${approvalSoltFileUrl(menuId)}/relink`, {
      tempAprId,
      aprId,
      dpjtBuildNo,
    })
  );
export const fetchApprovalFiles = (menuId: SampleApprovalMenuId, aprId: string) =>
  toFileResult(apiClient.get<ApprovalFileRow[]>(approvalFileUrl(menuId), { aprId }));

export const uploadApprovalFile = (menuId: SampleApprovalMenuId, aprId: string, file: File) => {
  const form = new FormData();
  form.append('aprId', aprId);
  form.append('file', file);
  return toFileResult(apiClient.post<ApprovalFileRow[]>(approvalFileUrl(menuId), form));
};

export const deleteApprovalFile = (
  menuId: SampleApprovalMenuId,
  aprId: string,
  atchFileId: string
) =>
  toFileResult(
    apiClient.post<ApprovalFileRow[]>(`${approvalFileUrl(menuId)}/delete`, { aprId, atchFileId })
  );

/** 첨부 다운로드 — 본문(blob) 을 브라우저 저장 */
export const downloadApprovalFile = async (
  menuId: SampleApprovalMenuId,
  atchFileId: string,
  fileName: string
): Promise<DownloadResult> => {
  try {
    const res = await apiClient.get<unknown>(
      `${approvalFileUrl(menuId)}/${encodeURIComponent(atchFileId)}`,
      undefined,
      { responseType: 'blob' }
    );
    if (res.status >= 400) return { ok: false };
    const blobUrl = URL.createObjectURL(res.data as unknown as Blob);
    const anchor = document.createElement('a');
    anchor.href = blobUrl;
    anchor.download = fileName;
    anchor.click();
    URL.revokeObjectURL(blobUrl);
    return { ok: true };
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }
};
