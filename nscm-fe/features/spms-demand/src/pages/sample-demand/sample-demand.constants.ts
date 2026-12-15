// SDM4020 화면의 이름표 — 다른 모든 파일이 여기서 import 한다.

// 화면 고유 ID. BE API 경로(/SDM4020/demand/SEARCH/proc-query)와 procedures.d.ts 의 RawProcedureMap 키의 기준.
export const MENU_ID = 'SDM4020' as const;
export type MENU_ID = typeof MENU_ID;

export const MENU_ID1010 = 'SDM1010' as const;
export type MENU_ID1010 = typeof MENU_ID1010;

// SDM4020 Sample Demand (샘플 수요 > 샘플 수요 현황 > 프로젝트 별 수요 — ROUTE_PATH 'spms-demand/sample-demand').
//   ⭐ 정본 원천 = `sdm4020/SDM4020_SampleDemand_화면설계서_20260928.xlsx` + 사내 DB `sdm4020/SDM4020_PKG.txt`
//     (PKG_SDM4020 — 2026-09-28 KTJ 작성분. 조회 SP 1본 + 저장 SP 1본).
//   구성 = SearchArea(10조건) + SubTitle(Search/Save/Excel/Column Setting) + 단일 그리드 (공용 DataGrid — 3단 헤더).
//   그리드 컬럼 = admin SHEET_COLUMNS 메타 (sdm4020/sql/03 — 시트 'Sample Demand', 설계서 [UI컬럼] 38열).
//     store.fetchStaticColumns → SampleDemandGrid staticColumns. 컬럼명/라벨/폭 하드코딩 금지.
//   ⚠ SP 실측(2026-09-30): 조회 WHERE 에 실제로 걸리는 조건은 P_DIVISION_ID / P_END_CUSTOMER / P_REG_REQ_DATE_FR~TO 만 —
//     P_DPJT_CODE / P_CUTOFF_WEEK / P_PLANT_ID / P_MODEL_CODE / P_PRD_REQ_DATE / P_ALL_VERSION_YN / P_APR_VERSION_YN 은 수신만.
//     계획반영여부(*_YN)·Status 컬럼은 상수('O'/'X'/'V'/'Y') 로 내려온다. 저장 SP 는 UPDATE 가 `0 = 1` 스텁 (EVENT 0).

// 서버로 보낼 sheet 이름 — PROC_M/API_ID 시트 토큰 = 이 값
export enum SHEETS {
  /** 프로젝트 별 수요 — PKG_SDM4020.P_SDM4020_GET_SAMPLE_DEMAND (커서 data) + SAVE 버튼 */
  DEMAND = 'demand',
  PERIOD = 'period',
  OLD_DEMAND = 'oldDemand',
}

export const ONE_YEAR_PERIOD_FILTERS = {
  frBucket: 'W',
  frDateVal: '0',
  frBucketType: 'S',
  toBucket: 'Y',
  toDateVal: '1',
  toBucketType: 'C',
} as const;

// ⭐ admin 컬럼 메타(SHEET_COLUMNS SHEET_NAME) 이름 — PROC_M 시트 토큰(SHEETS)과 축이 다르다.
//   값은 화면설계서 [UI컬럼 및 Measure정의] 시트의 "Sheet Name" 열 그대로 (SDM2040 전례).
export const COLUMN_SHEET = {
  DEMAND: 'Sample Demand',
  OLD_DEMAND: 'Qty. Confirm',
} as const;
export type ColumnSheet = (typeof COLUMN_SHEET)[keyof typeof COLUMN_SHEET];

// 커서명 (PROC_M 등재)
export enum RESPONSE_SET {
  DATA = 'data',
}

// 버튼 BTN_CD (SCM_ADM_MNU_BTN_MPG_M. SEARCH 는 공통 버튼)
export const BTN = {
  SEARCH: 'SEARCH',
  /** 저장 — PKG_SDM4020.P_SDM4020_SAVE_SAMPLE_DEMAND (행별 단건 call-proc) */
  SAVE: 'SAVE',
} as const;

// 조회조건 콤보 SQL_ID (설계서 개요 G열 공통 필터 — 전부 기존 등재분)
export const COMBO = {
  DIVISION: 'SpmsMyDivisionFilter',
  END_CUSTOMER: 'SpmsEndCustomerByDivision',
  CUTOFF_WEEK: 'SpmsCutoffWeek',
  PLANT: 'SpmsSopPlantByDiv',
} as const;

export const EXCEL_FILE_NAME = 'SampleDemand' as const;

// MSG 매핑 — 전부 기존 코드 재사용 (신규 채번 없음 — 다국어는 사용자 영역)
export const MSG = {
  DIVISION_REQUIRED: 'MSG00097', // Division 필수 (설계서 메시지 코드)
  DATE_INVERTED: 'MSG00108', // 기간 필수·역전 (설계서 메시지 코드)
  SAVE_CONFIRM: 'MSG00001', // 저장 confirm
  SAVED: 'MSG00002', // 저장 성공 (toast)
  SAVE_FAIL: 'MSG00003', // 저장 실패
  NO_CHANGES: 'MSG00004', // 수정한 내용 없음 (EVENT 0 허위성공 방지)
  NO_DATA: 'MSG00719',
} as const;

// LBL 매핑 — 조회조건 라벨 (그리드 헤더는 SHEET_COLUMNS COLUMN_LABEL_NAME). 전 라벨 t(ID, '_fallback') 경로.
//   LBL01151~01154 = 2026-09-30 사용자 채번분 (All Version / 생산 요청일 / Cut-Off 주차 / 결재 Version).
export const LBL = {
  DIVISION: 'LBL01232', // Div.
  END_CUSTOMER: 'LBL01003', // 고객
  DPJT_CODE: 'LBL00873', // D-PJT 코드
  CUTOFF_WEEK: 'LBL01153', // Cut-Off 주차
  PLANT_SITE: 'LBL01233', // Plant Site (supply FormationForm 과 동일 ID)
  MODEL: 'LBL01234', // Model (생산 코드 — 품목 팝업)
  REG_REQ_DATE: 'LBL01006', // 등록 요청일
  PRD_REQ_DATE: 'LBL01152', // 생산 요청일 (Reg Prod Date)
  ALL_VERSION: 'LBL01151', // All Version
  APR_VERSION: 'LBL01154', // 결재 Version (Appr Version)
  SEARCH: 'LBL00112', // Search
  COLUMN_SETTING: 'LBL00605', // Column Setting
  INVISIBLE: 'LBL00764',
  VISIBLE: 'LBL00765',
  NICK_NAME: 'LBL00767',
  QTY_TITLE: 'LBL01217', // 빌드 생산 총량
  BUILD_NO: 'LBL01159', // 빌드 No.
} as const;

// ===== 그리드 =====
/** 주차 / D-PJT Code / 생산 Lot — 연속 같은 값 세로 병합 (설계서 확인사항 1.1.1. 공용 CustomMergeManager 좌측 누적 키) */
export const LEFT_MERGE_BINDINGS = [
  'DIVISION_ID',
  'END_CUSTOMER_NAME',
  'CUTOFF_WEEK',
  'DPJT_NAME',
  'DPJT_CODE',
  'PROD_LOT',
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

/** Status 링크 컬럼 → 이동 화면 (설계서 확인사항 1.2.1 — 값이 있으면 링크) */
/*
생산요청 : SDM2010		
계획수율 : SDM2020		
제품사양 : SDM2030		
수량확정 : SDM2040		
요청품의 : SDM2050		
제작품의 : SDM2060		
Cathode Coating(J/R (m)) -CA_COAT_QTY : 
Anode Coating(J/R (m)) -AN_COAT_QTY :
EOL(ea (Cell))-PKG_QTY :
Module(ea (Module)) -MODULE_QTY :
Pack(ea Module)) -PACK_QTY :
export const STATUS_LINK_MENU: Record<string, string> = {
  REQ_PROD: 'SDM2010',
  TARGET_YIELD: 'SDM2020',
  SPEC: 'SDM2030',
  CNF_QTY: 'SDM2040',
  REQ_APROV: 'SDM2050',
  PROD_APRV: 'SDM2060',
};
*/
export const STATUS_LINK_MENU: Record<string, string> = {
  CA_COAT_QTY: 'SDM2040',
  AN_COAT_QTY: 'SDM2040',
  PKG_QTY: 'SDM2040',
  MODULE_QTY: 'SDM2040',
  PACK_QTY: 'SDM2040',
};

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
  CUTOFF_WEEK: 'CUTOFF_WEEK',
} as const;

export const OLD_BINDINGS = {
  CUTOFF_VER_ID: 'CUTOFF_VER_ID',
  DPJT_BUILD_NO: 'DPJT_BUILD_NO',
  DPJT_KEY: 'DPJT_KEY',
} as const;
