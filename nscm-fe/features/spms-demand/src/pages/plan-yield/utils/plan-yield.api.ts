// ⭐ SDM2020 — call-proc 직접 호출 헬퍼 (SAVEPLANT / CONFIRM 2본).
//   ⭐ 두 SP 는 '^' 벌크 파서 보유 (REGEXP_SUBSTR '[^\^]+' 인덱스 파싱) → SPMS 표준 = 벌크 1건
//   (lib/bulk-save — 빈 값 ' ' 센티널). 스칼라 IN (dpjtCode/dpjtBuildNo/plantId…) 은 조인하지 않는다.
//   성공판정 = parseCallProcResult 공통 (CODE 이름 '0' + EVENT 처리건수. EVENT 0 = 성공 토스트 금지).
//   세션 규약 (BE NDaoInterface 실측): sesUserId 만 BE 자동주입 — sesDivisionId 는 FE 세션값 전달.
import { apiClient } from '@foundation/apis';

import { downloadAttachFile, type DownloadResult, fileToBase64 } from '../../../lib/attach-file';
import { parseCallProcResult, toText, type CallProcResult } from '../../../lib/call-proc';
import { BTN, MENU_ID, SHEETS, YIELD_FILE_BTN } from '../plan-yield.constants';
import type { YieldFileRow } from '../plan-yield.types';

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

// 샘플 요청 법인 저장 payload — PKG_SDM2020.P_SDM2020_SAVE_PJT_SAMPLE_BUILD IN (PROC_M COL_NM camelCase 1:1).
//   SP 는 P_OPERATION_ID 전달 시 요청법인 저장 모드(빌드 생성 x) — 빌드 헤더 IN(dpjtBuildType 등)은 미전송.
//   replace-set: 패널 전 행을 '^' 로 접어 1건 전송 (SP 가 빌드 단위 DELETE 후 INSERT). dpjtKey 는 SP 가 해석.
export interface SavePlantPayload {
  dpjtCode: string; // P_DPJT_CODE (스칼라)
  dpjtBuildNo: string; // P_DPJT_BUILD_NO (스칼라)
  mgmtType: string; // P_MGMT_TYPE '^' (양음극 C/A/-)
  operationGroup: string; // P_OPERATION_GROUP '^'
  operationId: string; // P_OPERATION_ID '^'
  plantId: string; // P_PLANT_ID '^' (빈 값 = ' ')
  confirmFlag: string; // P_CONFIRM_FLAG '^' (CHECKED/UNCHECKED)
  sesDivisionId: string; // P_SES_DIVISION_ID
  mtrlType: string; // P_MTRL_TYPE '^' (소재 코드 — SP 는 양극·음극 행만 저장. SP 맨 끝 파라미터, 2026-11-03 sdm2020/sql/13)
}

export const callSavePlant = (payload: SavePlantPayload): Promise<CallProcResult> =>
  callProc(SHEETS.PLANT, BTN.SAVE_PLANT, { ...payload });

// 수율/Loss 계획 확정 payload — PKG_SDM2020.P_SDM2020_SAVE_PJT_YIELD IN (camelCase 1:1).
//   선택 **공정 그룹**(구분)의 조건행(그룹 헤더행 제외) 전 행을 '^' 로 접어 1건 전송 — 편집값만.
//   SP 반영 (2026-09-04, sdm2020/SDM2020_PKG.txt): 조회 단위가 공정 1건에서 구분 1블록으로 바뀌어 한 그리드에
//   여러 공정이 섞인다. plantId/operationId 는 행별 '^' 배열이고, SP 의 DELETE 범위는
//   (dpjtBuildNo + operationGroup + mgmtType) 단위다. 파라미터 이름·순서는 그대로라 PROC_M 갱신 불필요.
export interface ConfirmYieldPayload {
  dpjtCode: string; // 스칼라
  dpjtBuildNo: string; // 스칼라
  operationGroup: string; // 스칼라 — 선택 구분 (공정 그룹 E/A/P)
  mgmtType: string; // 스칼라 — 양음극 (C/A/-)
  yieldVer: string; // 스칼라 — 첫 행 YIELD_VER
  yieldMgmtKey: string; // '^'
  plantId: string; // '^' — 행별 요청법인 (구분 안에서 공정마다 다르다)
  operationId: string; // '^' — 행별 공정
  checkedFlag: string; // '^' CHECKED/UNCHECKED/NONE
  yieldVal: string; // '^' Delta (조정) (빈 값 ' ')
  addInfo1: string; // '^' 비고 (조정사유) (빈 값 ' ')
  sesDivisionId: string;
}

export const callConfirmYield = (payload: ConfirmYieldPayload): Promise<CallProcResult> =>
  callProc(SHEETS.YIELD, BTN.CONFIRM, { ...payload });

// 확정 뒤 생산량 생성 payload — PKG_SDM2030.P_SDM2030_SAVE_CNF_PROD_QTY IN (스칼라 단건, 빌드 단위).
//   dpjtKey 는 build 커서 DPJT_KEY (SelectedBuild 에는 없다). SP 내부 COMMIT.
export interface SaveCnfProdQtyPayload {
  dpjtKey: string; // P_DPJT_KEY
  dpjtBuildNo: string; // P_DPJT_BUILD_NO
  sesDivisionId: string; // P_SES_DIVISION_ID
}

export const callSaveCnfProdQty = (payload: SaveCnfProdQtyPayload): Promise<CallProcResult> =>
  callProc(SHEETS.YIELD, BTN.SAVE_QTY, { ...payload });

// 확정 취소 payload — PKG_SDM2020.P_SDM2020_CANCEL_PJT_YIELD IN (스칼라 단건, 선택 구분 단위).
//   SP 가 MST CONFIRM_FLAG 를 UNCHECKED 로 되돌리고 PLAN_YIELD 진행 상태를 재계산한다 (DTL 입력값 유지). EVENT = 해제 행 수
export interface CancelYieldPayload {
  dpjtKey: string; // P_DPJT_KEY — build 커서 DPJT_KEY
  dpjtBuildNo: string; // P_DPJT_BUILD_NO
  operationGroup: string; // P_OPERATION_GROUP — 선택 구분 (E/A/P)
  mgmtType: string; // P_MGMT_TYPE — 양음극 (C/A/-)
  sesDivisionId: string; // P_SES_DIVISION_ID
}

export const callCancelYield = (payload: CancelYieldPayload): Promise<CallProcResult> =>
  callProc(SHEETS.YIELD, BTN.CANCEL, { ...payload });

// ===== [2. 수율/Loss] 하단 첨부 — yieldFile 시트 call-proc (BE 무수정. 2026-10-30) =====
//   결재 화면 [결재의뢰] 첨부와 같은 박스지만 품의가 아니라 빌드 No. + 구분(공정 그룹) 단위 —
//   SP 가 SPMS_ATCH_FILE_MST.ATCH_FILE_KDN_CD = '{빌드 No.}_{공정 그룹}_YIELD' 로 저장하고 그 값으로 조회·삭제한다.
//     SEARCH   → PKG_SDM2020.P_SDM2020_GET_YIELD_FILE    (커서 data = 목록)
//     SAVE     → PKG_SDM2020.P_SDM2020_SAVE_YIELD_FILE   (1건 — 본문 base64 CLOB, lib/attach-file)
//     DELETE   → PKG_SDM2020.P_SDM2020_DELETE_YIELD_FILE (1건)
//     DOWNLOAD → PKG_SPL1010.P_SPL1010_GET_ATCH_FILE     (base64 조각 커서 — lib/attach-file downloadAttachFile)
//   업로드·삭제는 성공하면 목록을 다시 읽어 돌려준다 (결재 첨부 API 와 같은 반환 모양).

/** 첨부 단위 키 — 빌드 No. + 구분(공정 그룹 EC/EA/A/…) */
export interface YieldFileKey {
  dpjtBuildNo: string;
  operationGroup: string;
}

export interface YieldFileResult {
  ok: boolean;
  rows: YieldFileRow[];
  message?: string;
}

const yieldFileUrl = (btnCd: string) => `/${MENU_ID}/${SHEETS.YIELD_FILE}/${btnCd}/call-proc`;

// 목록 응답 result = { data: 목록 행[], result: [{ CODE, MSG }] } — parseCallProcResult 는 첫 배열(목록)을 결과커서로 잡아 쓰지 않는다
type Cursors = Record<string, Record<string, unknown>[] | undefined>;

export const fetchYieldFiles = async (key: YieldFileKey): Promise<YieldFileResult> => {
  try {
    const res = await apiClient.post<Cursors>(yieldFileUrl(YIELD_FILE_BTN.SEARCH), { ...key });
    const rs = res.data?.result?.result?.[0];
    if (res.status >= 400 || !rs || toText(rs.CODE) !== '0') {
      return { ok: false, rows: [], message: toText(rs?.MSG) || res.data?.message };
    }
    return { ok: true, rows: (res.data.result?.data ?? []) as unknown as YieldFileRow[] };
  } catch (e) {
    return { ok: false, rows: [], message: (e as Error).message };
  }
};

// 업로드·삭제 공통 — 성공(CODE 0 + EVENT > 0)이면 최신 목록, 아니면 SP 메시지
const thenFetch = async (key: YieldFileKey, result: CallProcResult): Promise<YieldFileResult> =>
  result.ok && result.event > 0
    ? fetchYieldFiles(key)
    : { ok: false, rows: [], message: result.message };

export const uploadYieldFile = async (key: YieldFileKey, file: File): Promise<YieldFileResult> => {
  try {
    const atchFileBase64 = await fileToBase64(file);
    const result = await callProc(SHEETS.YIELD_FILE, YIELD_FILE_BTN.SAVE, {
      ...key,
      atchFileName: file.name,
      atchFileBase64,
    });
    return thenFetch(key, result);
  } catch (e) {
    return { ok: false, rows: [], message: (e as Error).message };
  }
};

export const deleteYieldFile = async (
  key: YieldFileKey,
  atchFileId: string
): Promise<YieldFileResult> => {
  try {
    const result = await callProc(SHEETS.YIELD_FILE, YIELD_FILE_BTN.DELETE, { ...key, atchFileId });
    return thenFetch(key, result);
  } catch (e) {
    return { ok: false, rows: [], message: (e as Error).message };
  }
};

/** 첨부 다운로드 — base64 조각 커서를 이어 붙여 브라우저 저장 */
export const downloadYieldFile = (atchFileId: string, fileName: string): Promise<DownloadResult> =>
  downloadAttachFile(yieldFileUrl(YIELD_FILE_BTN.DOWNLOAD), atchFileId, fileName);
