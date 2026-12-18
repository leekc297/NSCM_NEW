// DMF0087 Sales Price Scheme — 82(ESS) 사업부 시스템 판가와 영업 담당 판가 구성을 견주어 일치 여부를 보는 화면
//   (신규 화면, AS-IS 없음). 설계서: 화면설계서_DMF0087_SalesPriceScheme_v3.xlsx
//   패키지: PKG_DMF0087 (조회 P_DMF0087_GET_SCMA · 저장 P_DMF0087_SAVE_SCMA · 버전 P_DMF0087_GET_VERSION,
//   2026-12-14 등록. 판가 재계산 P_DMF0087_CALC_PRICE 는 2026-12-16 추가(설계서 v3).
//   컷오프 P_DMF0087_CUTOFF_SCMA 는 SP_W 마감 배치가 부르고 화면은 부르지 않는다)
export const MENU_ID = 'DMF0087' as const;
export type MENU_ID = typeof MENU_ID;

// 라우팅 시트 = SCM_ADM_MNU_BTN_MPG_M.SHT_NM. 컬럼 메타 SHEET_NAME 과 개인화(SHEET_PRSL_YN) 시트명도 main 이다.
export enum SHEETS {
  MAIN = 'main',
  VERSION = 'version',
  TITLE_SET = 'titleSet',
}

export const RESPONSE_SET = {
  MAIN: 'o_rc1',
  VERSION: 'o_rc1',
  TITLE_SET: 'o_rc1',
} as const;
export type RESPONSE_SET = (typeof RESPONSE_SET)[keyof typeof RESPONSE_SET];

// 화면 전용 버튼 코드 — 「Sales Price (LOC/kWh) Calculate」(설계서 v3 [개요] 버튼 목록 · [권한]).
//   SCM_ADM_MNU_BTN_MPG_M main / CALC_PRICE → API DMF0087_main_CALC_PRICE → PKG_DMF0087.P_DMF0087_CALC_PRICE.
export const BTN_CALC_PRICE = 'CALC_PRICE' as const;

// 이 화면이 다루는 사업부. 설계서 [사업부별 분기] "82 전용"과 같은 값이다.
//   조회조건 Div 는 권한 사업부 중 이 값만 보여 주고, 없으면 빈 값으로 둔다.
export const SCREEN_DIVISION = '82';

// 편집할 수 있는 버전 — 버전 조회 첫 행(설계서 [개요] I11). 그 밖의 SP_W 마감 버전은 조회 전용이다.
export const CURRENT_VERSION = 'Current';

// 조회조건 콤보 — 필터 방식(파라미터 없이 전량, 화면이 buildComboOptions 로 좁힌다). 설계서 [콤보 조회 SQL].
export const SEARCH_COMBO = {
  division: 'FilterMyDivision',
  team: 'FilterTeambyDivision',
  endCustomer: 'FilterEndCustomerByDivision',
  appliedCell: 'FilterAppliedCellByDivision',
} as const;

// 양극재 관세 칸 목록 — 콤보 SQL LookupCommon(@lookupType 필수)으로 룩업을 읽는다(설계서 [개요] C78 ①).
//   CODE = 데이터 칸 이름(CAMR_DTY1 ~ 10) · NAME = 칸 제목, 받은 순서(DISPLAY_SEQ) = 칸 순서.
export const TARIFF_COMBO = {
  comboId: 'LookupCommon',
  lookupType: 'DMF0087_TARIFF_CTRY',
} as const;

// 양극재 관세 데이터 칸 — 조회 응답 · 저장 전송은 나라 수와 관계없이 늘 10칸이다(설계서 [개요] C78 ⑤).
//   컬럼 메타에는 10칸 모두 숨김(N)으로 등록돼 있고, 보이는 칸은 룩업이 정한다.
export const TARIFF_BINDINGS = Array.from({ length: 10 }, (_, i) => `CAMR_DTY${i + 1}`);
export const TARIFF_BINDING_SET: ReadonlySet<string> = new Set(TARIFF_BINDINGS);

// 입력 칸 중 숫자 9칸 — 계산(Contract Price (B) · Sales Price (C))에 쓰는 칸(설계서 [개요] C77).
export const PRICE_INPUTS = {
  BASE: 'BS_PRC',
  ADJ: 'PRC_ICR',
  AMPC: 'AMPC_SHR_AMT',
  SW: 'SW',
  METAL: 'METAL_ITPR',
  DUTY: 'DUTY_ITPR',
  WAREHOUSE: 'WH_CST',
  LOGISTICS: 'DTBN_CST',
  OTHERS: 'ETC_CST',
} as const;
// Contract Price (B) = Base Price (A) + Price Adj. + AMPC
export const CONTRACT_PARTS = [PRICE_INPUTS.BASE, PRICE_INPUTS.ADJ, PRICE_INPUTS.AMPC] as const;
// Sales Price (C) = B + SW + Metal Idx. Adj. + Tariff Idx. Adj. + Warehousing Cost + Logistics Cost + Others
export const SALES_EXTRA_PARTS = [
  PRICE_INPUTS.SW,
  PRICE_INPUTS.METAL,
  PRICE_INPUTS.DUTY,
  PRICE_INPUTS.WAREHOUSE,
  PRICE_INPUTS.LOGISTICS,
  PRICE_INPUTS.OTHERS,
] as const;
export const NUMBER_INPUTS: readonly string[] = [...CONTRACT_PARTS, ...SALES_EXTRA_PARTS];

// 기타 사유 칸 — 200자 이내(설계서 [개요] I51). 저장 인자 구분자 '^' 는 보내기 전에 지운다(설계서 [query] B11).
export const REASON_BINDING = 'ETC_RSN';
export const REASON_MAX_LENGTH = 200;

// 계산 칸 — 화면이 입력 중에 다시 계산해 보이고(설계서 [개요] C77), 저장 전송 대상이 아니다.
export const CALC = {
  PRICE: 'PRICE', // Sales Price (LOC/kWh) — 저장된 시스템 판가. 판가 재계산(CALC_PRICE) · SP_W 마감 때만 바뀐다(설계서 v3)
  MATCH: 'SLS_RPC_CNCD_YN', // Match w/ Sales Price(C) — TRUE / FALSE
  DIFF: 'DIF_DSTM', // Sales Price Difference — |PRICE − C|
  CONTRACT: 'CTRT_PRC', // Contract Price (B)
  SALES: 'SLS_PRC', // Sales Price (C)
} as const;
export const MATCH_VALUE = { TRUE: 'TRUE', FALSE: 'FALSE' } as const;
// 판가는 소수 넷째 자리로 견준다(설계서 [테스트 기준] E38, PKG_DMF0087 ROUND(SLS_PRC, 4)).
export const PRICE_COMPARE_SCALE = 4;

// 응답 행 칸 — EDIT_YN = Y 면 입력 칸 편집 가능(Version Current 이고 Currency 값이 있는 행).
//   공용 편집 판정(GridUtils.isEditableCell)은 행의 EDIT_FLAG 를 보므로 조회 결과를 행으로 옮길 때 같은 값을 채운다.
export const EDIT_YN = 'EDIT_YN';
export const EDIT_FLAG = 'EDIT_FLAG';

// 저장 인자 (SCM_ADM_PROC_M P_DMF0087_SAVE_SCMA COL_NM, SORT_ORD 1 ~ 29) 와 그 값을 가진 그리드 칸.
//   versionNo 는 그리드 칸이 아니라 조회한 Version 값이다. sesUserId 는 BE 가 채운다.
export const SAVE_KEY_COLUMNS = [
  { param: 'divisionId', binding: 'DIVISION_ID' },
  { param: 'projectCode', binding: 'PROJECT_CODE' },
  { param: 'scmSiteId', binding: 'SCM_SITE_ID' },
  { param: 'itemId', binding: 'ITEM_ID' },
  { param: 'incoterms', binding: 'INCOTERMS' },
  { param: 'fcstType', binding: 'FCST_TYPE' },
  { param: 'currency', binding: 'CURRENCY' },
  { param: 'domExp', binding: 'DOM_EXP' },
] as const;
export const SAVE_INPUT_COLUMNS = [
  { param: 'bsPrc', binding: PRICE_INPUTS.BASE },
  { param: 'prcIcr', binding: PRICE_INPUTS.ADJ },
  { param: 'ampcShrAmt', binding: PRICE_INPUTS.AMPC },
  { param: 'sw', binding: PRICE_INPUTS.SW },
  { param: 'metalItpr', binding: PRICE_INPUTS.METAL },
  { param: 'dutyItpr', binding: PRICE_INPUTS.DUTY },
  { param: 'whCst', binding: PRICE_INPUTS.WAREHOUSE },
  { param: 'dtbnCst', binding: PRICE_INPUTS.LOGISTICS },
  { param: 'etcCst', binding: PRICE_INPUTS.OTHERS },
  { param: 'etcRsn', binding: REASON_BINDING },
  { param: 'camrDty1', binding: 'CAMR_DTY1' },
  { param: 'camrDty2', binding: 'CAMR_DTY2' },
  { param: 'camrDty3', binding: 'CAMR_DTY3' },
  { param: 'camrDty4', binding: 'CAMR_DTY4' },
  { param: 'camrDty5', binding: 'CAMR_DTY5' },
  { param: 'camrDty6', binding: 'CAMR_DTY6' },
  { param: 'camrDty7', binding: 'CAMR_DTY7' },
  { param: 'camrDty8', binding: 'CAMR_DTY8' },
  { param: 'camrDty9', binding: 'CAMR_DTY9' },
  { param: 'camrDty10', binding: 'CAMR_DTY10' },
] as const;

// Project Input 창의 입력 칸 순서(설계서 popup-2 컬럼 정의 B59 ~ B68). 양극재 관세 칸은 룩업 순서로 뒤에 붙는다.
export const PROJECT_INPUT_BINDINGS: readonly string[] = [...NUMBER_INPUTS, REASON_BINDING];

// 컬럼 개인화(SCM_MST_TITLESET_USER) 조회 · 저장 키 — 조회 · 저장 · 진입 복원이 모두 같은 값을 써야 한다.
export const TITLESET_COLUMN_TYPE = 'C';

// Version 선택 팝업 조회 쿼리 키(tabId) — 서버로 가지 않는 클라이언트 식별자, 메인 조회와 캐시를 나눈다(POP-03).
export const MODAL_VERSION = 'DMF0087_VERSION' as const;

// Version 선택 팝업 칸 (설계서 popup-1 컬럼 정의 B57 ~ B61). 칸 메타가 등록된 시트가 아니라 화면 상수로 둔다
//   (DMF0086 Version 팝업과 같은 방식). 라벨 코드가 없는 칸은 header 를 그대로 쓴다.
export const VERSION_POPUP_COLUMNS: ReadonlyArray<{
  key: string;
  header: string;
  labelCode?: string;
  width: number;
  align: 'L' | 'C';
}> = [
  { key: 'VERSION_NO', header: 'Version', labelCode: 'LBL00606', width: 200, align: 'L' },
  { key: 'VERSION_DESCRIPTION', header: 'Description', width: 280, align: 'L' },
  { key: 'CUTOFF_YYYYMMDD', header: 'Cutoff Date', width: 110, align: 'L' },
  { key: 'SCMA_YN', header: 'Scheme', width: 70, align: 'C' },
];

// 메시지 · 라벨 코드 — 공용 표준 코드와 DMF0087 등록 코드만 쓴다(신규 채번 없음).
//   문구는 로컬 DB SCM_ADM_MSG_M 에서 확인했다(2026-12-14, v3 추가분 2026-12-17). 저장 검사 문구(MSG01518 ·
//   MSG01519 · MSG01520 · MSG01082)와 판가 재계산 사업부 검사 문구(MSG01523)는 프로시저가 결과 커서 MSG 로 돌려준다.
export const MSG = {
  CONFIRM_SAVE: 'MSG00001', // 저장 하시겠습니까?
  SAVED: 'MSG00002', // 성공적으로 저장되었습니다
  SAVE_FAIL: 'MSG00003', // 저장에 실패하였습니다
  NO_CHANGES: 'MSG00004', // 수정한 내용이 없습니다
  CONFIRM_RUN: 'MSG00033', // 실행하시겠습니까?
  REQUIRE_DIVISION: 'MSG00097', // Division 을 선택하세요
  BUSY: 'MSG00137', // 이전 작업이 아직 실행 중입니다
  PENDING_CHANGES: 'MSG00704', // 수정 중인 데이터가 있습니다. 조회 하시겠습니까?
  INVALID_NUMBER: 'MSG01082', // 유효한 숫자 형식이 아닙니다. {0}
  REASON_TOO_LONG: 'MSG01520', // 기타 사유는 200자를 넘을 수 없습니다.
  CALC_DONE: 'MSG01524', // 판가 계산이 완료되었습니다.
} as const;

export const LBL = {
  CALC_PRICE: 'LBL01379', // Sales Price (LOC/kWh) Calculate
  PROJECT_INPUT: 'LBL01373', // Project Input
  PJT_CODE: 'LBL01218', // PJT Code
  PROJECT: 'LBL00617', // Project
} as const;
