// ⭐ SDM4020 — call-proc 직접 호출 헬퍼 (SAVE 1본).
//   성공판정 = parseCallProcResult 공통 (CODE 이름 '0' + EVENT 처리건수. EVENT 0 = 성공 토스트 금지).
//   세션 규약 (BE NDaoInterface 실측): sesUserId 만 BE 자동주입 — sesDivisionId 는 FE 세션값 전달.
//   ⚠ SP 실측 (2026-09-30 sdm4020/SDM4020_PKG.txt): P_SDM4020_SAVE_SAMPLE_DEMAND 는 '^' 파서 없이 P_DPJT_MGMT_NO 스칼라로
//     UPDATE 한다 → 변경행마다 **단건** 호출 (lib/call-proc runPerRowProc). 본문 UPDATE 는 아직 `0 = 1` 스텁 (EVENT 0).
import { apiClient } from '@foundation/apis';

import { type CallProcResult, parseCallProcResult } from '../../../lib/call-proc';
import { BTN, MENU_ID, SHEETS } from '../sample-demand.constants';

export type { CallProcResult } from '../../../lib/call-proc';

/** 저장 payload — P_SDM4020_SAVE_SAMPLE_DEMAND IN (PROC_M COL_NM camelCase 1:1, sesUserId BE 주입 제외) */
export interface SaveDemandPayload {
  activeFlag: string; // 1 P_ACTIVE_FLAG — 'M' (수정행)
  dpjtKey: string; // 2 P_DPJT_KEY (행 숨김 컬럼)
  dpjtMgmtNo: string; // 3 P_DPJT_MGMT_NO (행 숨김 컬럼 — UPDATE 키)
  sampleVersion: string; // 4 P_SAMPLE_VERSION
  caCoatYn: string; // 5 P_CA_COAT_YN
  anCoatYn: string; // 6 P_AN_COAT_YN
  pkgYn: string; // 7 P_PKG_YN
  moduleYn: string; // 8 P_MODULE_YN
  prodCompCaYn: string; // 9 P_PROD_COMP_CA_YN
  prodCompAnYn: string; // 10 P_PROD_COMP_AN_YN
  prodCompAssyYn: string; // 11 P_PROD_COMP_ASSY_YN
  prodCompModlYn: string; // 12 P_PROD_COMP_MODL_YN
  sesDivisionId: string; // 13 P_SES_DIVISION_ID
}

export const callSaveDemand = async (payload: SaveDemandPayload): Promise<CallProcResult> => {
  const res = await apiClient.post<Record<string, unknown>>(
    `/${MENU_ID}/${SHEETS.DEMAND}/${BTN.SAVE}/call-proc`,
    { ...payload }
  );
  return parseCallProcResult(res.status, res.data);
};
