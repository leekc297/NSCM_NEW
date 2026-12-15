// ⭐ SDM2030 — call-proc 직접 호출 헬퍼 (SAVE / CONFIRM / CANCEL / SAVESTOCK / SAVEDOE 5본).
//   성공판정 = parseCallProcResult 공통 (CODE 이름 '0' + EVENT 처리건수. EVENT 0 = 성공 토스트 금지).
//   세션 규약 (BE NDaoInterface 실측): sesUserId 만 BE 자동주입 — sesDivisionId 는 FE 세션값 전달.
//   ⚠ SP 실측 (2026-10-07 sdm2030/SDM2030_PKG.txt):
//     - SAVE_SPEC_N_PROD_QTY (2026-10-07 추가) = 스칼라 단건 — 1batch 고형분량 3칸을 조회값/입력값 쌍으로 받아 다르면 저장.
//     - CNF_SPEC_ONLY (2026-10-07 — CNF_SPEC_N_PROD_QTY 대체) = 스칼라 단건 — 키 3 + 확인 c-DN 버전.
//       내부에서 P_SDM2030_SAVE_CNF_PROD_QTY(생산량 재계산 — 재고사용 반영)까지 돈다.
//     - CANCEL_CNFM_SPEC 도 스칼라 단건: 키 3 + 세션 2 + 결과커서.
//     - SAVE_OPER_STOCK_QTY / SAVE_DOE_SHEET 는 P_ACTIVE_FLAG 기준 '^' 파서 보유 → 벌크 1건
//       (lib/bulk-save — 빈 값 ' ' 센티널).
import { apiClient } from '@foundation/apis';

import { parseCallProcResult, type CallProcResult } from '../../../lib/call-proc';
import { BTN, MENU_ID, SHEETS } from '../confirm-spec.constants';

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

/** Spec. 저장 payload — P_SDM2030_SAVE_SPEC_N_PROD_QTY IN (PROC_M COL_NM camelCase 1:1, 스칼라 단건).
 *  각 칸은 조회값(SP 가 "계산값"으로 비교)과 입력값 쌍 — 같으면 기존 값 유지, 다르면 입력값 저장 */
export interface SaveSpecPayload {
  dpjtKey: string; // 1 P_DPJT_KEY
  dpjtBuildNo: string; // 2 P_DPJT_BUILD_NO
  dpjtMgmtNo: string; // 3 P_DPJT_MGMT_NO
  an1batchTop: string; // 4 P_AN_1BATCH_TOP (조회값)
  an1batchTopUser: string; // 5 P_AN_1BATCH_TOP_USER (입력값)
  an1batchDown: string; // 6 P_AN_1BATCH_DOWN
  an1batchDownUser: string; // 7 P_AN_1BATCH_DOWN_USER
  ca1batchTot: string; // 8 P_CA_1BATCH_TOT
  ca1batchTotUser: string; // 9 P_CA_1BATCH_TOT_USER
  sesDivisionId: string; // 10 P_SES_DIVISION_ID (11 P_SES_USER_ID 는 BE 자동주입)
  cellModVal: string;
  cellModValUser: string;
  modPakVal: string;
  modPakValUser: string;
}

export const callSaveSpec = (payload: SaveSpecPayload): Promise<CallProcResult> =>
  callProc(SHEETS.SPEC, BTN.SAVE, { ...payload });

/** Spec. 확정 payload — P_SDM2030_CNF_SPEC_ONLY IN (스칼라 단건) */
export interface ConfirmSpecPayload {
  dpjtKey: string; // 1 P_DPJT_KEY
  dpjtBuildNo: string; // 2 P_DPJT_BUILD_NO
  dpjtMgmtNo: string; // 3 P_DPJT_MGMT_NO
  verIdCdn: string; // 4 P_VER_ID_CDN — 확인할 c-DN 버전 (조회 결과 현재 버전)
  sesDivisionId: string; // 5 P_SES_DIVISION_ID (6 P_SES_USER_ID 는 BE 자동주입)
}

export const callConfirmSpec = (payload: ConfirmSpecPayload): Promise<CallProcResult> =>
  callProc(SHEETS.SPEC, BTN.CONFIRM, { ...payload });

/** Spec. 확인 취소 payload — P_SDM2030_CANCEL_CNFM_SPEC IN (스칼라 단건. 키 = 좌측에서 선택한 수요행 SelectedDemand 와 같다) */
export interface CancelSpecPayload {
  dpjtKey: string; // 1 P_DPJT_KEY
  dpjtBuildNo: string; // 2 P_DPJT_BUILD_NO
  dpjtMgmtNo: string; // 3 P_DPJT_MGMT_NO
  sesDivisionId: string; // 4 P_SES_DIVISION_ID (5 P_SES_USER_ID 는 BE 자동주입)
}

export const callCancelSpec = (payload: CancelSpecPayload): Promise<CallProcResult> =>
  callProc(SHEETS.SPEC, BTN.CANCEL, { ...payload });

/** 생산량 재고사용 저장 payload — P_SDM2030_SAVE_OPER_STOCK_QTY IN ('^' 벌크 1건) */
export interface SaveStockPayload {
  activeFlag: string; // P_ACTIVE_FLAG '^' — I/D/M (행 수 판정 축)
  dpjtKey: string; // '^'
  dpjtBuildNo: string; // '^'
  dpjtMgmtNo: string; // '^'
  divisionId: string; // '^'
  stackMethod: string; // '^'
  mgmtType: string; // '^'
  operationId: string; // '^' P_OPERATION_ID
  stockQty: string; // '^' (빈 값 = ' ')
  sesDivisionId: string; // 스칼라
}

export const callSaveStock = (payload: SaveStockPayload): Promise<CallProcResult> =>
  callProc(SHEETS.SPEC, BTN.SAVE_STOCK, { ...payload });

/** DOE 상세 저장 payload — P_SDM2030_SAVE_DOE_SHEET IN ('^' 벌크 1건 — 전 행렬 전송) */
export interface SaveDoePayload {
  activeFlag: string; // P_ACTIVE_FLAG '^'
  dpjtCode: string; // 스칼라
  dpjtBuildNo: string; // '^' (SP 가 행별로 읽는다 — GRID_ID)
  rowId: string; // '^'
  colId: string; // '^'
  colVal: string; // '^'
  colColor: string; // '^'
  colAlign: string; // '^'
  colWidth: string; // '^'
  fontColor: string; // '^'
  fontBold: string; // '^'
  colMerge: string; // '^' — 병합 시작 Cell 의 "ROW_ID_COL_ID"
  rowMerge: string; // '^'
  sesDivisionId: string; // 스칼라
}

export const callSaveDoe = (payload: SaveDoePayload): Promise<CallProcResult> =>
  callProc(SHEETS.DOE, BTN.SAVE_DOE, { ...payload });
