// DMF0088 Exchange Rate Report — 82(ESS) 사업부 매출 보고 환율(사업계획 · 이동계획 · 실적)을 두 가지로 견주어 보는 화면
//   (신규 화면, AS-IS 없음). 설계서: 화면설계서_DMF0088_ExchangeRateReport_v3.xlsx
//   패키지: PKG_DMF0088 (조회 P_DMF0088_GET_EXRT · 사업계획 조회 P_DMF0088_GET_BIZ_PLN · 사업계획 저장
//   P_DMF0088_SAVE_BIZ_PLN · 버전 P_DMF0088_GET_VERSION, 2026-12-14 등록)
export const MENU_ID = 'DMF0088' as const;
export type MENU_ID = typeof MENU_ID;

// 라우팅 시트 = SCM_ADM_MNU_BTN_MPG_M.SHT_NM. 컬럼 메타 SHEET_NAME 도 같은 값이다(diff 는 메타 전용 — 서버 호출 없음).
//   사람별 칸 설정(SHEET_PRSL_YN)은 없다(설계서 [테스트 기준] B22).
export enum SHEETS {
  BASE = 'base',
  COMP = 'comp',
  DIFF = 'diff',
  BIZ_PLAN = 'bizPlan',
  VERSION = 'version',
}

export const RESPONSE_SET = {
  BASE: 'o_rc1',
  COMP: 'o_rc1',
  BIZ_PLAN: 'o_rc1',
  VERSION: 'o_rc1',
} as const;
export type RESPONSE_SET = (typeof RESPONSE_SET)[keyof typeof RESPONSE_SET];

// 컬럼 메타를 읽는 시트 — 그리드 3개와 사업계획 팝업.
export const META_SHEETS = [SHEETS.BASE, SHEETS.COMP, SHEETS.DIFF, SHEETS.BIZ_PLAN] as const;
export type META_SHEET = (typeof META_SHEETS)[number];

// 이 화면이 다루는 사업부. 설계서 [사업부별 분기] "82 전용"과 같은 값이다.
export const SCREEN_DIVISION = '82';

// 조회조건 콤보 — Div 는 필터 방식(화면이 82 만 남긴다). 설계서 [콤보 조회 SQL].
export const SEARCH_COMBO = {
  division: 'FilterMyDivision',
} as const;

// 룩업 — 콤보 SQL LookupCommon(@lookupType 필수, CODE = SEGMENT1 · NAME = SEGMENT2, DISPLAY_SEQ 순서).
export const LOOKUP_COMBO = 'LookupCommon';
export const LOOKUP = {
  EXRT_TYPE: 'DMF0088_EXRT_TYPE', // grid-1 · 2 위 Exchange Rate Type (BIZ_PLN · MOVE · ACTUAL)
  BIZ_PLN_TYPE: 'DMF0088_BIZ_PLN_TYPE', // 팝업 Exchange Rate Type (BIZ_PLN 한 행, 고정)
} as const;

// Exchange Rate Type 코드 (룩업 DMF0088_EXRT_TYPE SEGMENT1). 이동계획만 Version 을 쓴다(설계서 [개요] O13).
export const EXRT_TYPE = {
  BIZ_PLAN: 'BIZ_PLN',
  MOVE: 'MOVE',
  ACTUAL: 'ACTUAL',
} as const;

// Version — 버전 조회 첫 행. 이동계획을 고르면 이 값으로 채운다(설계서 [개요] I13 · I15).
export const CURRENT_VERSION = 'Current';

// 그리드 위 조회조건 기본값 (설계서 [개요] I12 · I14) — grid-1 사업계획, grid-2 이동계획 Current.
export const DEFAULT_RATE = {
  [SHEETS.BASE]: { exrtType: EXRT_TYPE.BIZ_PLAN, versionNo: '' },
  [SHEETS.COMP]: { exrtType: EXRT_TYPE.MOVE, versionNo: CURRENT_VERSION },
} as const;
export type RATE_SHEET = SHEETS.BASE | SHEETS.COMP;

// 조회 결과 칸 구분 (응답 PERIOD_TYPE) — M 달 · Q 분기 평균 · Y 연 평균.
export const PERIOD_TYPE = {
  MONTH: 'M',
  QUARTER: 'Q',
  YEAR: 'Y',
} as const;

// 통화 칸과 값 칸 (컬럼 메타). 값 칸(EXCHANGE_PRICE) 행은 그리드 칸이 아니라 월 · 평균 칸의 너비 · 소수 자리 · 입력 구분
//   원본이다(설계서 [셋팅] E7) — 고정 칸에서는 빼고 기간만큼 화면이 칸을 만든다.
export const CURRENCY_BINDING = 'CURRENCY';
export const VALUE_BINDING = 'EXCHANGE_PRICE';

// 동적 칸 binding 접두 — 그리드 3개는 응답 PERIOD_KEY(202601 · 2026Q1 · 2026), 팝업은 YYYYMM 을 붙인다.
export const PERIOD_PREFIX = 'P_';

// 실적 달 머리글 아래에 붙이는 표시(설계서 [개요] C73 "머리글 아래 Act.").
export const ACT_MARK = 'Act.';

// 사업계획 환율 팝업 조회 쿼리 키(tabId) — 서버로 가지 않는 클라이언트 식별자, 메인 조회와 캐시를 나눈다(POP-03).
export const MODAL_VERSION = 'DMF0088_VERSION' as const;
export const MODAL_BIZ_PLAN = 'DMF0088_BIZ_PLAN' as const;

// Version 선택 팝업 칸 (설계서 popup-1 컬럼 정의 B57 ~ B60). 칸 메타가 등록된 시트가 아니라 화면 상수로 둔다.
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

// 메시지 · 라벨 코드 — 공용 표준 코드와 DMF0088 등록 코드만 쓴다(신규 채번 없음). 문구는 로컬 DB 에서 확인(2026-12-14).
//   저장 검사 문구(MSG01521 · MSG01522 · MSG01082)는 프로시저가 결과 커서 MSG 로 돌려준다.
export const MSG = {
  CONFIRM_SAVE: 'MSG00001', // 저장 하시겠습니까?
  SAVED: 'MSG00002', // 성공적으로 저장되었습니다
  SAVE_FAIL: 'MSG00003', // 저장에 실패하였습니다
  NO_CHANGES: 'MSG00004', // 수정한 내용이 없습니다
  REQUIRE_DIVISION: 'MSG00097', // Division 을 선택하세요
  PERIOD_INVERTED: 'MSG00108', // 조회 기간이 잘못되었습니다 (시작일 > 종료일).
  BUSY: 'MSG00137', // 이전 작업이 아직 실행 중입니다
  REQUIRE_PERIOD: 'MSG00665', // 조회 기간을 입력하세요.
  PENDING_CHANGES: 'MSG00704', // 수정 중인 데이터가 있습니다. 조회 하시겠습니까?
} as const;

export const LBL = {
  PERIOD: 'LBL00013',
  VERSION: 'LBL00606',
  CURRENCY: 'LBL01372',
  BASE: 'LBL01374', // Base Exchange Rate
  COMP: 'LBL01375', // Comparison Exchange Rate
  DIFF: 'LBL01376', // Exchange Rate Difference (1-2)
  BIZ_PLAN: 'LBL01377', // Biz Plan Exchange Rate
  EXRT_TYPE: 'LBL01378', // Exchange Rate Type
  EXCEL: 'LBL00670',
  SAVE: 'LBL00111',
  CLOSE: 'LBL00627',
  SEARCH: 'LBL00664',
} as const;
