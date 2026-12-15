// SPL1010 샘플 생산 계획 업로드 (샘플 생산 > 샘플 생산 계획 — ROUTE_PATH 'spms-production/sample-prod-plan').
//   원천 = spl1010/샘플 생산계획_20261008.xlsx + 테이블 명세(SPMS_BOARD_CONTENT_MST / SPMS_ATCH_FILE_MST).
//   첨부파일은 BE 무수정 원칙으로 call-proc 에 base64 문자열(CLOB 파라미터)로 싣는다 — PKG_SPL1010 이 BLOB 변환.
export const MENU_ID = 'SPL1010' as const;
export type MENU_ID = typeof MENU_ID;

// API 시트 토큰 = SHEET_COLUMNS 시트명 (spl1010/sql 01~03 동일 값)
export enum SHEETS {
  MAIN = 'prodPlan',
  /** 등록일 기본 구간 — PKG_SDM1010.P_SDM1010_GET_PERIOD 공유 (커서 data[0].YMD_FR / YMD_TO) */
  PERIOD = 'period',
}

// 등록일 기본 구간 3개월 (오늘의 3개월 전 같은 날 ~ 오늘). M bucket + C(해당일) —
//   GET_PERIOD 의 TO 'Y' 분기 결함 때문에 SDM1010/1020 도 M bucket 만 쓴다 (spms-demand lib/search 주석).
//   SPL1010/period/SEARCH 배선·버튼권한 = spl1010/sql/01 [5]
export const THREE_MONTH_PERIOD_FILTERS = {
  frBucket: 'M',
  frDateVal: '-3',
  frBucketType: 'C',
  toBucket: 'M',
  toDateVal: '0',
  toBucketType: 'C',
} as const;

export const BTN = {
  SAVE: 'SAVE',
  DOWNLOAD: 'DOWNLOAD',
} as const;

// 첨부파일 셀 — 저장된 파일이면 다운로드 링크
export const FILE_BINDING = 'ATCH_FILE_SAVE_NM' as const;

// 파일등록 버튼 컬럼 — SDM1010 행 버튼과 같은 메타 계약 (SHEET_COLUMNS ATTRIBUTE1='ACTION', 커서 미반환)
export const ACTION_ATTR = 'ACTION' as const;

// ponytail: base64 JSON 전송 상한. BE Jackson 문자열 상한(2천만 자)·요청 크기를 넘지 않게 10MB 로 둔다.
//   더 큰 파일이 필요하면 multipart 공통 업로드 API 가 생긴 뒤 그쪽으로 옮길 것.
export const MAX_FILE_MB = 10;

export const LBL = {
  SEARCH: 'LBL00112',
  TITLE: 'LBL00397',
  REG_DATE: 'LBL01157', // 등록일
  FILE_REG: 'LBL01158', // 파일등록
} as const;

export const MSG = {
  FILE_TOO_LARGE: 'MSG01085', // 첨부 파일 용량 크기가 한도{0}를 초과하였습니다.
  DOWNLOAD_FAIL: 'MSG01455', // 첨부파일 다운로드 실패
  NOT_OWNER: 'MSG01506', // 등록자만 수정/삭제할 수 있습니다.
} as const;
