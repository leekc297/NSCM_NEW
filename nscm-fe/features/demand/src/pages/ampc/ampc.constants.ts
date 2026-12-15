// DMF0086 AMPC — 82(ESS) 사업부 AMPC 수령금액 · Share 금액 월별 입력 + 월별 매출용량 · Share 금액 Total 조회
//   (신규 화면, AS-IS 없음). 설계서: 화면설계서_DMF0086_AMPC_v1.xlsx
//   패키지: PKG_DMF0086 (조회 P_DMF0086_GET_AMPC · 월 칸 P_DMF0086_GET_PERIOD · 버전 P_DMF0086_GET_VERSION ·
//   저장 P_DMF0086_SAVE_AMPC, 2026-12-09 등록)
export const MENU_ID = 'DMF0086' as const;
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

// main 시트에 SEARCH · SAVE 외에 등록된 버튼 코드 (SCM_ADM_MNU_BTN_MPG_M) — 월 칸 머리글 조회.
export const PROC_ACTION = {
  SPREAD_TITLE_DATE: 'SPREAD_TITLE_DATE',
} as const;

// 이 화면이 다루는 사업부. 설계서 [사업부별 분기] "82 전용"과 PKG_DMF0086 C_DIVISION_82 가 같은 값이다.
export const SCREEN_DIVISION = '82';

// 조회조건 콤보 — 전부 필터 방식(파라미터 없이 전량, 화면이 buildComboOptions 로 좁힌다). 설계서 [콤보 조회 SQL].
//   ItemType 은 DIVISION_ID 칸이 없는 콤보라 사업부로 좁히지 않는다.
export const SEARCH_COMBO = {
  division: 'FilterMyDivision',
  team: 'FilterTeambyDivision',
  endCustomer: 'FilterEndCustomerByDivision',
  appliedCell: 'FilterAppliedCellByDivision',
  itemType: 'ItemType',
  bizType: 'FilterBizType',
  // 룩업 BUCKET2_TYPE_CODE (MONTHLY · QUARTERLY · YEARLY, DMF0042 Business Plan 과 같은 콤보) — BUCKET 두 값만 쓴다.
  bucket: 'BucketType2',
} as const;

// Bucket (요청 2026-12-14) — 콤보 CODE 값. 프로시저 인자가 아니라 화면이 칸을 고른다.
//   MONTHLY = 월 칸 + Year Sum 칸(기존 모양), YEARLY = Year Sum 칸만 · 조회 전용(Save 없음).
//   Year Sum 값은 조회 프로시저가 이미 준다(P_DMF0086_GET_AMPC PRD_TP Y).
export const BUCKET = {
  MONTHLY: 'MONTHLY',
  YEARLY: 'YEARLY',
} as const;
export type BUCKET = (typeof BUCKET)[keyof typeof BUCKET];
export const BUCKET_CODES: ReadonlySet<string> = new Set(Object.values(BUCKET));

// Measure 코드 (SCM_MST_SHEET_MEASURE DMF0086/main, PKG_DMF0086 C_MSR_*).
export const MEASURE = {
  SALES_ENERGY: 'MMLY_SLS_ENGY', // 월별 매출용량 (MWh) — 조회 전용
  RECEIVED: 'AMPC_RECV_AMT', // AMPC 수령금액 ($/kWh) — 입력
  SHARE_RATE: 'AMPC_SHR_RT', // AMPC Share 비율 (%) — 조회 전용
  SHARE_AMOUNT: 'AMPC_SHR_AMT', // AMPC Share 금액 ($/kWh) — 입력
  SHARE_TOTAL: 'AMPC_SHR_AMT_TTL', // AMPC Share 금액 Total — 조회 전용
} as const;

// 입력 Measure 의 짝 — 같은 레벨 · 같은 달에 한 쌍으로 저장해야 한다(PKG_DMF0086 저장 검사 MSG01514).
export const PAIR_MEASURE: Record<string, string> = {
  [MEASURE.RECEIVED]: MEASURE.SHARE_AMOUNT,
  [MEASURE.SHARE_AMOUNT]: MEASURE.RECEIVED,
};

// Measure 별 소수 자릿수 — UI Category Setup Measure 탭 "Column param2"(SCM_MST_SHEET_MEASURE.ATTRIBUTE2)에 숫자로 둔다
//   (사용자 결정 2026-12-10). ATTRIBUTE1 은 조회 프로시저가 Measure 이름 다국어 코드로 쓰므로 비어 있는 2번을 쓴다.
//   값이 없거나 숫자가 아니면 반올림하지 않고 받은 값 그대로 보인다(천 단위 쉼표만).
export const MEASURE_SCALE_ATTRIBUTE = 'attribute2';

// Measure 값 뒤에 붙이는 단위 — 비율은 % 로 보인다(설계서 [Measure 규칙] E6 "% 표시").
export const MEASURE_SUFFIX: Record<string, string> = {
  [MEASURE.SHARE_RATE]: '%',
};

// 블록 종류 (응답 ROW_TP) — PJT = Project 블록(Model 빈 행), MDL = Model 블록. 저장 인자 levelTp 와 같은 값이다.
export const ROW_TP = {
  PROJECT: 'PJT',
  MODEL: 'MDL',
} as const;

// 응답 SRC_TP — Model 블록 값의 출처. P = Model 입력이 없어 Project 입력 값을 보여 준다(빨간 글자).
export const SRC_TP_PROJECT = 'P';

// Project 블록의 Model 칸 표시 값(설계서 [개요] I37 "Project 블록은 빈 값 (화면 「-」)").
export const PROJECT_ROW_ITEM_ID = '-';

// 동적 칸 binding 접두 — 월 칸 M_YYYYMM, Year Sum 칸 Y_YYYY.
export const MONTH_PREFIX = 'M_';
export const YEAR_PREFIX = 'Y_';

// 접기 · 펼치기 단추가 붙는 칸 — Project Code 칸 하나(요청 2026-12-14).
//   종전(설계서 [개요] I33 ~ I35)에는 Team · End Customer · Project(이름) 칸에도 달아 Team · End Customer 단계까지
//   접었으나, 요청으로 그 단추를 지우고 Project 단계(Model 블록 숨김 · 보임)만 남겼다.
export const FOLD_BINDING = 'PROJECT_CODE';

// 컬럼 개인화(SCM_MST_TITLESET_USER) 조회 · 저장 키 — 조회 · 저장 · 진입 복원이 모두 같은 값을 써야 한다.
export const TITLESET_COLUMN_TYPE = 'C';

// Version 선택 팝업 조회 쿼리 키(tabId) — 서버로 가지 않는 클라이언트 식별자, 메인 조회와 캐시를 나눈다(POP-03).
export const MODAL_VERSION = 'DMF0086_VERSION' as const;

// Version 선택 팝업 칸 — 칸 메타가 등록된 시트가 아니라(설계서 popup-1 칸 정의 없음) 화면 상수로 둔다.
//   DMF0083 Exchange Rate 팝업과 같은 방식. 라벨 코드가 없는 칸은 header 를 그대로 쓴다.
export const VERSION_POPUP_COLUMNS: ReadonlyArray<{
  key: string;
  header: string;
  labelCode?: string;
  width: number;
}> = [
  { key: 'VERSION_NO', header: 'Version', labelCode: 'LBL00606', width: 200 },
  { key: 'VERSION_DESCRIPTION', header: 'Description', width: 280 },
  { key: 'CUTOFF_YYYYMMDD', header: 'Cutoff Date', width: 110 },
];

// 메시지 · 라벨 코드 — 공용 표준 코드와 PKG_DMF0086 등록 코드만 쓴다(신규 채번 없음).
//   문구는 로컬 DB SCM_ADM_MSG_M 에서 확인했다(2026-12-10). 저장 검사 문구(MSG01512 ~ MSG01515 · MSG01082)는
//   프로시저가 결과 커서 MSG 로 돌려준다.
export const MSG = {
  CONFIRM_SAVE: 'MSG00001', // 저장 하시겠습니까?
  SAVED: 'MSG00002', // 성공적으로 저장되었습니다
  SAVE_FAIL: 'MSG00003', // 저장에 실패하였습니다
  NO_CHANGES: 'MSG00004', // 수정한 내용이 없습니다
  REQUIRE_DIVISION: 'MSG00097', // Division 을 선택하세요
  PERIOD_INVERTED: 'MSG00108', // 조회 기간이 잘못되었습니다
  BUSY: 'MSG00137', // 이전 작업이 아직 실행 중입니다
} as const;

export const LBL = {
  EXPAND_ALL: 'LBL01354', // Expand All
  COLLAPSE_ALL: 'LBL01355', // Collapse All
} as const;
