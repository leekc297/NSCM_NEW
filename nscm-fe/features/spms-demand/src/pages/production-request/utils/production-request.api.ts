// ⭐ SDM2010 — call-proc 직접 호출 헬퍼 (PKG_SDM2010 SAVE 2본 — 전부 단건).
//   성공판정 = parseCallProcResult 공통 (SDM lib/call-proc — CODE 이름 '0' + EVENT 처리건수.
//   EVENT '0' 이면 성공 토스트 금지 — 허위성공 방지 계보). 실패(예외)는 RAISE_APPLICATION_ERROR
//   → HTTP 오류 경로로 수신.
//   ⚠ 세션 파라미터 규약 (BE NDaoInterface._selectList 실측): sesUserId 만 BE 자동주입 —
//   sesDivisionId 는 자동주입되지 않으므로 payload 에 FE 세션값으로 직접 넣는다.
import { apiClient } from '@foundation/apis';
import { CRUD_TYPE } from '@foundation/constants';

import {
  extractRows,
  parseCallProcResult,
  toText,
  type CallProcResult,
} from '../../../lib/call-proc';
import { parseAnyDate } from '../../../lib/date';
import { BTN, MENU_ID, SHEETS } from '../production-request.constants';
import type { DemandRow } from '../production-request.types';

export type { CallProcResult } from '../../../lib/call-proc';

const callProc = async (
  sheet: SHEETS,
  btnCd: string,
  payload: Record<string, unknown>
): Promise<CallProcResult> => {
  const res = await apiClient.post<Record<string, unknown>>(
    `/${MENU_ID}/${sheet}/${btnCd}/call-proc`,
    payload
  );
  return parseCallProcResult(res.status, res.data);
};

// 샘플 빌드 저장 payload — P_SDM2010_SAVE_PJT_SAMPLE_BUILD IN (PROC_M COL_NM camelCase 1:1).
//   ⚠ 설계서에 P_DPJT_BUILD_SEQ 가 빌드/묶음 2회 기재 — 묶음 차수는 P_DPJT_BIND_SEQ 오기로 보고
//   bindSeq 로 전달한다 (constants.ts 정오 메모 — PROC_M 등재 시 실서명과 대조 필수).
export interface SaveSampleBuildPayload {
  dpjtCode: string; // P_DPJT_CODE — Tree 선택 정보
  dpjtBuildNo: string; // P_DPJT_BUILD_NO — Tree 선택 정보
  dpjtBuildType: string; // P_DPJT_BUILD_TYPE — 빌드 차수 구분 (사용자 입력)
  dpjtBuildSeq: string; // P_DPJT_BUILD_SEQ — 빌드 차수 Sequence (사용자 입력)
  dpjtBindType: string; // P_DPJT_BIND_TYPE — 묶음 차수 구분 (사용자 입력)
  dpjtBindSeq: string; // 묶음 차수 Sequence (사용자 입력 — 위 정오 메모)
  note: string; // P_NOTE — 특이사항
  sesDivisionId: string; // P_SES_DIVISION_ID — FE 세션값 (BE 자동주입 아님 — 상단 규약)
}

export const callSaveSampleBuild = (payload: SaveSampleBuildPayload): Promise<CallProcResult> =>
  callProc(SHEETS.BUILD, BTN.SAVE_BUILD, { ...payload });

// 기존 빌드 특이사항 저장 payload — P_SDM2010_SAVE_PJT_SAMPLE_BUILD_NOTE IN (PROC_M COL_NM camelCase 1:1).
//   SP = SPMS_PROJECT_SAMPLE_BUILD.NOTE 단건 UPDATE (DPJT_KEY + DPJT_BUILD_NO). sesUserId 는 BE 자동주입.
export interface SaveSampleBuildNotePayload {
  dpjtKey: string; // P_DPJT_KEY — 빌드 커서 DPJT_KEY
  dpjtBuildNo: string; // P_DPJT_BUILD_NO — Tree 선택 빌드
  note: string; // P_NOTE — 특이사항
  sesDivisionId: string; // P_SES_DIVISION_ID — FE 세션값 (BE 자동주입 아님 — 상단 규약)
}

export const callSaveSampleBuildNote = (
  payload: SaveSampleBuildNotePayload
): Promise<CallProcResult> => callProc(SHEETS.BUILD, BTN.SAVE_BUILD_NOTE, { ...payload });

export interface deleteSampleBuildPayload {
  dpjtKey: string; // P_DPJT_KEY — 빌드 커서 DPJT_KEY
  dpjtBuildNo: string; // P_DPJT_BUILD_NO — Tree 선택 빌드
}

export const callDeleteSampleBuild = (payload: deleteSampleBuildPayload): Promise<CallProcResult> =>
  callProc(SHEETS.BUILD, BTN.DELETE_PJT, { ...payload });

// 샘플 수요 저장 payload — P_SDM2010_SAVE_PJT_SAMPLE_DEMAND IN (PROC_M COL_NM camelCase 1:1).
//   ⭐ 행별 단건 호출 (SDM1020 확정 계보 — '^' bulk join 금지: 빈 토큰 행밀림/스칼라 세션값 오염 함정).
//   ⭐ 키 이름·개수는 SP 선언(2026-09-17 실측 22 IN — P_PRDN_REQ_DTM 추가)과 1:1 이어야 한다. BE 는 PROC_M 의 COL_NM 으로
//     payload 를 찾아 바인딩하므로, 이름이 다르면 그 파라미터는 조용히 NULL 로 들어간다.
//     ⚠ 이 SP 에는 P_SES_DIVISION_ID 가 **없다** — 사업부는 P_DIVISION_ID(=divisionId)로 들어간다.
//        (예전엔 sesDivisionId 로 보내 P_DIVISION_ID 가 NULL 로 저장됐다 — 2026-09-08 수정)
//   선언 순서(1~22): activeFlag / dpjtMgmtNo / dpjtBuildNo / dpjtKey / dpjtUseType / reqRoute /
//     divisionId / cellType / stackMethod / bizType / dpjtUseTypeDetail / reqQty / uom / itemId /
//     cellId / prdnReqDtm / shipReqDate / sampleProcessType / processPlanDate / picUserId / note / sesUserId
//   ⚠ 처리 유형/처리 예정일은 그리드에서 뺐지만(2026-09-17) SP IN 에는 남아 있다 — 커서가 내려준 행 값을
//     그대로 되돌려 보내야 수정(M) 저장 때 기존 값이 NULL 로 덮이지 않는다.
export interface SaveSampleDemandPayload {
  activeFlag: string; // 1 P_ACTIVE_FLAG — 'I' / 'M' / 'D' (CRUD_TYPE 'C'→'I' 매핑 — 호출부)
  dpjtMgmtNo: string; // 2
  dpjtBuildNo: string; // 3
  dpjtKey: string; // 4
  dpjtUseType: string; // 5
  reqRoute: string; // 6
  divisionId: string; // 7 P_DIVISION_ID — 행 값, 없으면 세션 사업부 (⚠ sesDivisionId 아님)
  cellType: string; // 8
  stackMethod: string; // 9
  bizType: string; // 10
  dpjtUseTypeDetail: string; // 11
  reqQty: string; // 12
  uom: string; // 13
  itemId: string; // 14
  cellId: string; // 15
  prdnReqDtm: string; // 16 생산 요청일 — 'YYYY-MM-DD' 또는 '' (SP SUBSTR 1..10 파싱)
  shipReqDate: string; // 17 출하 요청일 — 'YYYY-MM-DD' 또는 '' (SP SUBSTR 1..10 파싱)
  sampleProcessType: string; // 18 — 그리드 미표시, 행 값 그대로 전달 (상단 ⚠)
  processPlanDate: string; // 19 — 그리드 미표시, 행 값 그대로 전달 (상단 ⚠)
  picUserId: string; // 20 — 사람 ID (화면은 이름을 보여주지만 저장은 ID)
  note: string; // 21
  sesUserId: string; // 22 P_SES_USER_ID — BE 자동주입 (상단 규약)
}

// 수요 저장 결과 — 결과커서에 PIC 중 프로젝트 권한(CONFIRM) 없는 사용자도 함께 온다 (SP 2026-09-30).
//   MISS_AUTH = '이름[ID], 이름[ID]' 표시용 / MISS_AUTH_USER = 'ID^ID' (없으면 둘 다 '')
export interface SaveSampleDemandResult extends CallProcResult {
  missAuth: string;
  missAuthUser: string;
}

export const callSaveSampleDemand = async (
  payload: SaveSampleDemandPayload
): Promise<SaveSampleDemandResult> => {
  const res = await apiClient.post<Record<string, unknown>>(
    `/${MENU_ID}/${SHEETS.DEMAND}/${BTN.SAVE_DEMAND}/call-proc`,
    { ...payload }
  );
  const first = extractRows(res.data)?.[0];
  return {
    ...parseCallProcResult(res.status, res.data),
    missAuth: toText(first?.MISS_AUTH),
    missAuthUser: toText(first?.MISS_AUTH_USER),
  };
};

/** 행별 저장 결과의 권한 없는 PIC 를 사용자 ID 기준으로 모은다 (target = Map<ID, '이름[ID]'>, 먼저 온 값 유지) */
export const collectMissAuth = (
  target: Map<string, string>,
  missAuth: string,
  missAuthUser: string
): void => {
  const labels = missAuth.split(',').map(label => label.trim());
  missAuthUser.split('^').forEach(id => {
    const userId = id.trim();
    if (!userId || target.has(userId)) return;
    target.set(userId, labels.find(label => label.endsWith(`[${userId}]`)) ?? userId);
  });
};

// 권한 없는 PIC 권한 부여 payload — P_SDM2010_SAVE_PIC_AUTH IN (PROC_M COL_NM camelCase 1:1).
//   sesUserId 는 BE 자동주입. SP 가 SPMS_PROJECT_USER_MAP 에 CONFIRM 상태로 MERGE(없는 사용자만 INSERT).
export interface SavePicAuthPayload {
  dpjtKey: string; // P_DPJT_KEY — 선택 빌드 DPJT_KEY (스칼라)
  missAuthUser: string; // P_MISS_AUTH_USER — 'ID^ID'
  dpjtAuthType: string; // P_DPJT_AUTH_TYPE — 'WRITE' (스칼라)
}

export const callSavePicAuth = (payload: SavePicAuthPayload): Promise<CallProcResult> =>
  callProc(SHEETS.DEMAND, BTN.SAVE_PIC_AUTH, { ...payload });

// 날짜 셀 → SP TO_DATE 호환 'YYYY-MM-DD' / 빈 값 '' ('-' 센티널 금지 — TO_DATE 파싱 오류 계보)
const toDateParam = (value: unknown): string => {
  const parsed = parseAnyDate(value);
  return parsed ? parsed.format('YYYY-MM-DD') : '';
};

/** 수요 그리드 변경 행 → 저장 payload (CRUD_TYPE 'C'→'I' 매핑 — SP I/M/D 분기).
 *  ⚠ SP 에 P_DPJT_CODE 가 없어 dpjtCode 는 받지 않는다 (예전 시그니처의 미사용 인자 — 2026-09-08 제거).
 *  사업부/셀타입/공법/사업유형/DPJT_KEY 는 신규행에 없을 수 있어 선택 빌드 값으로 메운다. */
export const toSaveDemandPayload = (
  row: DemandRow,
  fallback: {
    divisionId: string;
    dpjtKey?: string;
    cellType?: string;
    stackMethod?: string;
    bizType?: string;
  }
): SaveSampleDemandPayload => ({
  activeFlag: row.CRUD_TYPE === CRUD_TYPE.CREATE ? CRUD_TYPE.INSERT : toText(row.CRUD_TYPE),
  dpjtMgmtNo: toText(row.DPJT_MGMT_NO),
  dpjtBuildNo: toText(row.DPJT_BUILD_NO),
  dpjtKey: toText(row.DPJT_KEY) || toText(fallback.dpjtKey),
  dpjtUseType: toText(row.DPJT_USE_TYPE),
  reqRoute: toText(row.REQ_ROUTE),
  divisionId: toText(row.DIVISION_ID) || fallback.divisionId,
  cellType: toText(row.CELL_TYPE) || toText(fallback.cellType),
  stackMethod: toText(row.STACK_METHOD) || toText(fallback.stackMethod),
  bizType: toText(row.BIZ_TYPE) || toText(fallback.bizType),
  dpjtUseTypeDetail: toText(row.DPJT_USE_TYPE_DETAIL),
  reqQty: toText(row.REQ_QTY),
  uom: toText(row.UOM),
  itemId: toText(row.ITEM_ID),
  cellId: toText(row.CELL_ID),
  prdnReqDtm: toDateParam(row.PRDN_REQ_DTM),
  shipReqDate: toDateParam(row.SHIP_REQ_DATE),
  sampleProcessType: toText(row.SAMPLE_PROCESS_TYPE),
  processPlanDate: toDateParam(row.PROCESS_PLAN_DATE),
  picUserId: toText(row.PIC_USER_ID),
  note: toText(row.NOTE),
  sesUserId: toText(row.SES_USER_ID), // BE 가 세션값으로 덮어쓴다 (커서에 없는 컬럼이라 보통 '')
});
