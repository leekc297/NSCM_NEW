// ⭐ SDM2040 — call-proc 직접 호출 헬퍼 (CONFIRM / CANCEL 2본).
//   성공판정 = parseCallProcResult 공통 (CODE 이름 '0' + EVENT 처리건수. EVENT 0 = 성공 토스트 금지).
//   세션 규약 (BE NDaoInterface 실측): sesUserId 만 BE 자동주입 — sesDivisionId 는 FE 세션값 전달.
//   ⚠ SP 실측 (2026-09-15 sdm2040/SDM2040_PKG.txt):
//     - CNFM_TOTAL_PROD_QTY 는 P_ACTIVE_FLAG 기준 '^' 파서 보유 — 행 컬럼은 벌크 1건(lib/bulk-save — 빈 값 ' ' 센티널).
//       루프 뒤 QTY_CNF_FLAG UPDATE 가 P_DPJT_KEY / P_DPJT_BUILD_NO 를 **스칼라**로 비교하므로 두 키는 스칼라로 보낸다
//       (한 화면 = 한 빌드 — 전 행 같은 값). 루프 안의 V_DPJT_KEY/V_DPJT_BUILD_NO 도 스칼라를 읽도록 SP 정정 필요 (i≥2 행 NULL).
//     - CANCEL_CNFM_QTY 는 스칼라 단건.
import { apiClient } from '@foundation/apis';

import { parseCallProcResult, type CallProcResult } from '../../../lib/call-proc';
import { BTN, MENU_ID, SHEETS } from '../confirm-qty.constants';

export type { CallProcResult } from '../../../lib/call-proc';

const callProc = async (
  sheet: SHEETS,
  btnCd: string,
  payload: Record<string, string>
): Promise<CallProcResult> => {
  const res = await apiClient.post<Record<string, unknown>>(
    `/${MENU_ID}/${sheet}/${btnCd}/call-proc`,
    payload
  );
  return parseCallProcResult(res.status, res.data);
};

/** 빌드생산총량 확정 payload — P_SDM2040_CNFM_TOTAL_PROD_QTY IN (PROC_M COL_NM camelCase 1:1) */
export interface ConfirmQtyPayload {
  activeFlag: string; // 1 P_ACTIVE_FLAG '^' — M (변경행. 없으면 ' ' 1토큰 = 확정 플래그만)
  dpjtKey: string; // 2 P_DPJT_KEY — 스칼라 (build 커서)
  dpjtBuildNo: string; // 3 P_DPJT_BUILD_NO — 스칼라 (Tree 선택)
  divisionId: string; // 4 '^' — 조회 결과 행 값
  stackMethod: string; // 5 '^'
  mgmtType: string; // 6 '^'
  operationId: string; // 7 '^'
  lineId: string; // 8 '^' — 사용자 수정 값
  prodDate: string; // 9 '^' — 사용자 수정 값 'YYYY-MM-DD' (SP SUBSTR 1..10 TO_DATE)
  prodCompDate: string; // 9 '^' — 사용자 수정 값 'YYYY-MM-DD' (SP SUBSTR 1..10 TO_DATE)
  sesDivisionId: string; // 10 P_SES_DIVISION_ID
}

export const callConfirmQty = (payload: ConfirmQtyPayload): Promise<CallProcResult> =>
  callProc(SHEETS.QTY, BTN.CONFIRM, { ...payload });

/** 빌드생산총량 확정 취소 payload — P_SDM2040_CANCEL_CNFM_QTY IN (스칼라 단건) */
export interface CancelQtyPayload {
  dpjtKey: string; // 1 P_DPJT_KEY
  dpjtBuildNo: string; // 2 P_DPJT_BUILD_NO
  sesDivisionId: string; // 3 P_SES_DIVISION_ID
}

export const callCancelQty = (payload: CancelQtyPayload): Promise<CallProcResult> =>
  callProc(SHEETS.QTY, BTN.CANCEL, { ...payload });
