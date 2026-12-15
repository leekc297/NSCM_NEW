// SDM4030 화면의 이름표 — 다른 모든 파일이 여기서 import 한다.

// 화면 고유 ID. BE API 경로(/SDM4030/gantt/SEARCH/proc-query)와 procedures.d.ts 의 RawProcedureMap 키의 기준.
export const MENU_ID = 'SDM4030' as const;
export type MENU_ID = typeof MENU_ID;
export const MENU_ID1010 = 'SDM1010' as const;
export type MENU_ID1010 = typeof MENU_ID1010;

export enum SHEETS {
  APPROVAL = 'sampleApproval',
  PERIOD = 'period',
}

// 커서명 (PROC_M 등재)
export enum RESPONSE_SET {
  DATA = 'data',
}

export const ONE_YEAR_PERIOD_FILTERS = {
  frBucket: 'M',
  frDateVal: '-12',
  frBucketType: 'C',
  toBucket: 'M',
  toDateVal: '0',
  toBucketType: 'C',
} as const;

// 조회조건 콤보 SQL_ID (설계서 개요 G열 공통 필터. 뒤 2본은 SDM4030/sql/05 신규)
export const COMBO = {
  DIVISION: 'SpmsMyDivisionFilter',
  END_CUSTOMER: 'SpmsEndCustomerByDivision',
} as const;

/** Bucket 기본값 (설계서 개요 F19) */
export const DEFAULT_BUCKET = 'M' as const;

/** 막대 기본색 — 커서 CHART_COLOR 가 비면 (설계서 확인사항 1.1.1) */
export const DEFAULT_CHART_COLOR = '#EEEEEE' as const;

export const EXCEL_FILE_NAME = 'SampleApproval' as const;
export const SOP_DATE_BINDING = 'SOP_DATE' as const;

// MSG 매핑 — 전부 기존 코드 재사용 (신규 채번 없음 — 다국어는 사용자 영역)
export const MSG = {
  DIVISION_REQUIRED: 'MSG00097', // Division 필수
  DATE_INVERTED: 'MSG00108', // 등록 완료일 필수·역전
} as const;

// LBL 매핑 — 전부 기존 코드 재사용 (조회조건 라벨. 그리드 헤더는 SHEET_COLUMNS COLUMN_LABEL_NAME)
export const LBL = {
  DIVISION: 'LBL01232', // Div.
  END_CUSTOMER: 'LBL01003', // 고객 (SDM1020 조회조건과 동일)
  PROJECT_NAME: 'LBL00869', // Project Name
  MODEL: 'LBL01234', // Model
  REG_COMP_DATE: 'LBL00857', // 등록 완료일
  BUCKET: 'LBL00710', // Bucket
  SEARCH: 'LBL00112', // Search
  CUTOFF_WEEK: 'LBL01153', // Cut-Off 주차
  PRD_REQ_DATE: 'LBL01152', // 생산 요청일 (Reg Prod Date)
  TITLE: 'LBL00397',
  REG_NAME: 'LBL01188',
  REG_PROD_DATA: 'LBL01152',
  REG_DATA: 'LBL01231',
} as const;

// ⚠ i18n 미채번 문구 — 임의 채번 금지 관행상 리터럴로 둔다 (SDM2050 TEXT 전례).
//   사용자가 LBL/MSG 를 채번하면 이 표만 t(ID, '_문구') 로 바꾼다.
export const TEXT = {
  WRITE_STATUS: '작성 상태',
  MY_TEAM: 'My Team',
  /** 수량 없는 막대 하단 (목업 'TBD') */
  TBD: 'TBD',
  NO_DATA: '조회된 데이터가 없습니다.',
} as const;

// 막대·행 묶음에 쓰는 커서 컬럼 (설계서 확인사항 1.1.1 + 현 커서 실측 대체값). 설계서 Cell object 'Gantt' 6열 = 여기 바인딩.
export const GANTT_BINDING = {
  KEY: 'DPJT_KEY',
  OPERATION_ID: 'OPERATION_ID',
  WEEK_NAME: 'WEEK_NAME',
  DIVISION_ID: 'DIVISION_ID',
  END_CUSTOMER: 'END_CUSTOMER',
  END_CUSTOMER_NAME: 'END_CUSTOMER_NAME',
  DPJT_CODE: 'DPJT_CODE',
  BIZ_TYPE: 'BIZ_TYPE_NAME',
  SOP_PLANT_ID: 'SOP_PLANT_ID',
  SOP_DATE: 'SOP_DATE',
  /** 고객사 — 같은 고객 프로젝트를 붙여 놓는 기준 (좌측 고정열 세로 병합 전제) */
  CUSTOMER: 'END_CUSTOMER_NAME',
  START: 'START_DATE',
  END: 'END_DATE',
  /** 상단 — 설계서 CHART_NAME (현 커서 미반환 → DPJT_BUILD_TYPE_DISP 대체) */
  NAME: 'CHART_NAME',
  NAME_FALLBACK: 'DPJT_BUILD_TYPE_DISP',
  /** 하단 — 수량 + UOM (REQ_QTY 현 커서 미반환 → 'TBD') */
  QTY: 'REQ_QTY',
  UOM: 'UOM',
  COLOR: 'CHART_COLOR',
  OPERATION_SEQ: 'OPERATION_SEQ',
} as const;

/** DOE 첨부파일 — 'Y' 면 클립 아이콘 (목업) */
export const DOE_BINDING = 'DOE' as const;
export const DOE_ON = 'Y' as const;
export const YN_MK = '-' as const;
export const DPJT_BUILD_NO_BINDING = 'DPJT_BUILD_NO' as const;
/** 행 권한 원천 — 커서 DPJT_AUTH_TYPE (ADMIN/WRITE 만 편집. lib/sampleAuth) */
export const AUTH_BINDING = 'DPJT_AUTH_TYPE' as const;

/** 링크 이동 시 넘어가는 화면에 인계하는 빌드 키 (lib/pendingBuild) */
export const BUILD_KEY_BINDINGS = {
  CODE: 'DPJT_CODE',
  BUILD_NO: 'DPJT_BUILD_NO',
  APR_ID: 'APR_ID',
  APR_TYPE: 'APR_TYPE',
} as const;

export const OLD_BINDINGS = {
  CUTOFF_VER_ID: 'CUTOFF_VER_ID',
  DPJT_BUILD_NO: 'DPJT_BUILD_NO',
  DPJT_KEY: 'DPJT_KEY',
} as const;

// ===== 그리드 =====
/** 주차 / D-PJT Code / 생산 Lot — 연속 같은 값 세로 병합 (설계서 확인사항 1.1.1. 공용 CustomMergeManager 좌측 누적 키) */
export const LEFT_MERGE_BINDINGS = [
  'DIVISION_ID',
  'END_CUSTOMER_NAME',
  'DPJT_NAME',
  'DPJT_CODE',
  'DPJT_BUILD_NO_DISP',
  'APR_TYPE_NM',
] as const;
/** 관리번호 기준 세로 병합 (설계서 1.1.2 — 양극코팅~팩 / 양극~모듈팩 / 수량확정~DOE 첨부파일) */
export const MGMT_MERGE_KEY = 'DPJT_MGMT_NO' as const;
export const MGMT_PROD_LOT = 'PROD_LOT' as const;
export const MGMT_MERGE_BINDINGS = [
  'CA_COAT_QTY',
  'AN_COAT_QTY',
  'PKG_QTY',
  'MODULE_QTY',
  'PACK_QTY',
  'CA_COAT_YN',
  'AN_COAT_YN',
  'PKG_YN',
  'MODULE_YN',
  'PROD_COMP_CA_YN',
  'PROD_COMP_AN_YN',
  'PROD_COMP_ASSY_YN',
  'PROD_COMP_MODL_YN',
  'CNF_QTY',
  'REQ_APROV',
  'PROD_APRV',
  'DOE',
] as const;

/** 편집 컬럼 — 저장 SP IN 파라미터 (Sample Version / 계획반영여부 4종). 실제 게이트는 메타 INPUT_TP_CD 와 AND */
export const EDIT_BINDINGS = [
  'SAMPLE_VERSION',
  'CA_COAT_YN',
  'AN_COAT_YN',
  'PKG_YN',
  'MODULE_YN',
  'PROD_COMP_CA_YN',
  'PROD_COMP_AN_YN',
  'PROD_COMP_ASSY_YN',
  'PROD_COMP_MODL_YN',
] as const;

export const STATUS_LINK_MENU: Record<string, string> = {
  REQ_SAMPLE: 'SDM2050',
  REQ_PROD: 'SDM2060',
  REQ_SHIP: 'SDM3010',
};

export const TAG_ATTR = 'TAG' as const;
export const TAG_SOURCE: Record<string, { name: string; color: string }> = {
  APR_STAT_ID: {
    name: 'APR_STAT_NM',
    color: 'APR_STAT_COLOR_TYPE',
  },
};
