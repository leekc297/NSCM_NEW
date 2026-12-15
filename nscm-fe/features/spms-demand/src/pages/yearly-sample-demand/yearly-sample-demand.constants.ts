// SDM4010 화면의 이름표 — 다른 모든 파일이 여기서 import 한다.

// 화면 고유 ID. BE API 경로(/SDM4010/gantt/SEARCH/proc-query)와 procedures.d.ts 의 RawProcedureMap 키의 기준.
export const MENU_ID = 'SDM4010' as const;
export type MENU_ID = typeof MENU_ID;
export const MENU_ID1010 = 'SDM1010' as const;
export type MENU_ID1010 = typeof MENU_ID1010;

// SDM4010 Yearly Sample Demand (샘플 수요 > 샘플 수요 현황 > 연간 수요 — ROUTE_PATH 'spms-demand/yearly-sample-demand').
//   ⭐ 정본 원천 = `sdm4010/SDM4010_YearlySampleDemand_화면설계서_20260921.xlsx` + 사내 DB `sdm4010/SDM4010_PKG.txt`
//     (PKG_SDM4010 — 2026-09-22 KTJ 작성분. 조회 SP 1본 — 저장 없음, 조회 전용 화면).
//   구성 = SearchArea(8조건) + SubTitle(Search/Excel) + Gantt 그리드 (공용 components/gantt-chart — 프로젝트 행 × 빌드 막대).
//   좌측 고정열 = admin SHEET_COLUMNS 메타 (sdm4010/sql/03 — 시트 'gantt', 설계서 [UI컬럼] 'Gantt Chart' 15열. 표시 3열 Fixed).
//     store.fetchStaticColumns → GanttGrid staticColumns. 컬럼명/라벨/폭 하드코딩 금지.
//   ⚠ SP 실측(2026-09-23): P_DPJT_NAME / P_MODEL_CODE / P_MY_TEAM_YN / P_DPJT_WRITE_STATUS 는 수신만 하고 WHERE 에 없다
//     (작성 상태는 주석 처리). 커서에 CHART_NAME / REQ_QTY 도 없다 — FE 는 DPJT_BUILD_TYPE_DISP / 'TBD' 로 대체 표시.

// 서버로 보낼 sheet 이름 — PROC_M/API_ID 시트 토큰 = SHEET_COLUMNS SHEET_NAME = 이 값
export enum SHEETS {
  /** Gantt 조회 — PKG_SDM4010.P_SDM4010_GET_SAMPLE_DEMAND_GANTT (커서 data) */
  GANTT = 'gantt',
  PERIOD = 'period',
  LABEL = 'label',
}

export const COLUMN_SHEET = {
  DEMAND: 'gantt',
  OLD_DEMAND: 'Qty. Confirm',
} as const;
export type ColumnSheet = (typeof COLUMN_SHEET)[keyof typeof COLUMN_SHEET];

export interface GanttLabel {
  COL_DATE: string;
  COL_GROUP: string;
  COL_LABEL: string;
}

// 커서명 (PROC_M 등재)
export enum RESPONSE_SET {
  DATA = 'data',
}

export const ONE_YEAR_PERIOD_FILTERS = {
  frBucket: 'Y',
  frDateVal: '0',
  frBucketType: 'S',
  toBucket: 'Y',
  toDateVal: '0',
  toBucketType: 'E',
} as const;

// 조회조건 콤보 SQL_ID (설계서 개요 G열 공통 필터. 뒤 2본은 sdm4010/sql/05 신규)
export const COMBO = {
  DIVISION: 'SpmsMyDivisionFilter',
  END_CUSTOMER: 'SpmsEndCustomerByDivision',
  CUTOFF_WEEK: 'SpmsCutoffWeek',
  BUCKET: 'DpjtGanttBucket',
} as const;

/** Bucket 기본값 (설계서 개요 F19) */
export const DEFAULT_BUCKET = 'M' as const;

/** 막대 기본색 — 커서 CHART_COLOR 가 비면 (설계서 확인사항 1.1.1) */
export const DEFAULT_CHART_COLOR = '#EEEEEE' as const;

export const EXCEL_FILE_NAME = 'YearlySampleDemand' as const;
export const SOP_DATE_BINDING = 'SOP_DATE' as const;

// MSG 매핑 — 전부 기존 코드 재사용 (신규 채번 없음 — 다국어는 사용자 영역)
export const MSG = {
  DIVISION_REQUIRED: 'MSG00097', // Division 필수
  DATE_INVERTED: 'MSG00108', // 등록 완료일 필수·역전
} as const;

// LBL 매핑 — 전부 기존 코드 재사용 (조회조건 라벨. 그리드 헤더는 SHEET_COLUMNS COLUMN_LABEL_NAME)
export const LBL = {
  DIVISION: 'LBL01232', // 사업부.
  END_CUSTOMER: 'LBL01003', // 고객 (SDM1020 조회조건과 동일)
  PROJECT_NAME: 'LBL00869', // Project Name
  MODEL: 'LBL00669', // Model
  REG_COMP_DATE: 'LBL00857', // 등록 완료일
  BUCKET: 'LBL00710', // Bucket
  SEARCH: 'LBL00112', // Search
  CUTOFF_WEEK: 'LBL01153', // Cut-Off 주차
  PRD_REQ_DATE: 'LBL01152', // 생산 요청일 (Reg Prod Date)
  COLUMN_SETTING: 'LBL00605', // Column Setting
  INVISIBLE: 'LBL00764',
  VISIBLE: 'LBL00765',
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
