// grid-1 · grid-2 위 조회조건 한 벌 (설계서 [개요] B12 ~ B15). versionNo 는 이동계획일 때만 쓴다.
export interface RateCondition {
  exrtType: string;
  versionNo: string;
}

// 조회조건 — Div · Period(일자, 고른 날짜가 든 달 전체) 와 그리드 위 조건 두 벌.
//   Condition(F6) 저장이 평평한 키만 다루므로 그리드 위 조건도 키를 풀어 둔다.
export interface SearchParams {
  divisionId: string;
  fromYyyymmdd: string;
  toYyyymmdd: string;
  baseExrtType: string;
  baseVersionNo: string;
  compExrtType: string;
  compVersionNo: string;
}

// 그리드 행 — 통화 하나가 한 행, 기간 칸은 P_{PERIOD_KEY}.
export type RateRow = WijmoRowItem;

// base · comp / SEARCH 결과 한 줄 (통화 x 칸).
export interface RateResultRow {
  CURRENCY: string;
  YYYY: string;
  PERIOD_TYPE: string;
  PERIOD_KEY: string;
  PERIOD_NAME: string;
  EXCHANGE_PRICE: number | null;
  ACT_YN: string;
}

// 기간 칸 하나 — 응답 행 순서가 칸 순서다(설계서 [개요] C71).
export interface PeriodSlot {
  key: string; // PERIOD_KEY (202601 · 2026Q1 · 2026) 또는 팝업 YYYYMM
  type: string; // M · Q · Y
  yyyy: string;
  name: string; // Jan ~ Dec · 1Q Avg. · Annual Avg.
}

// 조회 결과를 그리드로 펼친 것.
export interface RateTable {
  rows: RateRow[];
  slots: PeriodSlot[];
  // 실적 달 (ACT_YN = Y 인 통화가 하나라도 있는 달)의 PERIOD_KEY
  actualKeys: ReadonlySet<string>;
}

// version / SEARCH 결과.
export interface VersionRow {
  VERSION_NO: string;
  VERSION_DESCRIPTION: string | null;
  CUTOFF_YYYYMMDD: string | null;
}

// bizPlan / SEARCH 결과 한 줄 (통화 x 달).
export interface BizPlanResultRow {
  CURRENCY: string;
  YYYYMM: string;
  EXCHANGE_PRICE: number | null;
}

// bizPlan / SAVE 인자 (칸마다 '^' 로 이은 문자열, PROC_M 순서 1 ~ 4). sesUserId 는 BE 가 채운다.
export interface BizPlanSavePayload {
  divisionId: string;
  yyyymm: string;
  currency: string;
  exchangePrice: string;
}
