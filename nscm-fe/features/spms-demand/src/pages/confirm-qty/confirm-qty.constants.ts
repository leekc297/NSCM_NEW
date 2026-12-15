// SDM2040 화면의 이름표 — 다른 모든 파일이 여기서 import 한다.

// 화면 고유 ID. BE API 경로(/admin/menu/SDM2040/column)와 procedures.d.ts 의 RawProcedureMap 키의 기준.
export const MENU_ID = 'SDM2040' as const;
export type MENU_ID = typeof MENU_ID;

export const MENU_ID2010 = 'SDM2010' as const;
export type MENU_ID2010 = typeof MENU_ID2010;

// SDM2040 Confirm Prod. Qty. (샘플 수요 > 샘플제작 요청 > 생산 총량 확정 — ROUTE_PATH 'spms-demand/confirm-qty').
//   ⭐ 정본 원천 = `sdm2040/SDM2040_ConfirmQty_화면설계서_20260915.xlsx` + 사내 DB `sdm2040/SDM2040_PKG.txt`.
//   조회조건(SearchArea) 없음 — 좌측 샘플 현황 Tree(SDM2010 공유)의 빌드 No. 선택이 조회 트리거.
//   구성 = Tree + ProcessFlow(SDM2010 공유) + [1. 샘플 요청 리스트] 패널(빌드 헤더 + 수요 그리드 + 진척률 — SDM2030 과 같은 SP)
//     + 우측 [2. 빌드 생산 총량 확정] = "* 빌드 No." 헤더 + [확정]/[취소] 버튼 + 빌드 단위 생산량 그리드(라인·생산일 편집).
//   ⚠ tree / process / build 시트: SDM2010/SDM2020/SDM2030 과 SP 를 공유 — PKG_SDM2010.P_SDM2010_GET_PJT_SAMPLE_TREE /
//     _PROCESS / _BUILD. demand 시트는 PKG_SDM2030.P_SDM2030_GET_PJT_SAMPLE_DEMAND 공유 (설계서 샘플요청리스트 시트).
//   ⚠ 설계서 샘플요청리스트 1.1 "생산코드 클릭 시 Right 조회(P_SDM2030_GET_SPEC_N_PROD_QTY)" 는 SDM2030 잔재 —
//     SDM2040 조회 SP(P_SDM2040_GET_TOTAL_PROD_QTY)는 빌드 단위(P_DPJT_KEY + P_DPJT_BUILD_NO)라 좌측 행 클릭 트리거가 없다.
//     DPJT_KEY 는 Tree 에 없어 build 커서 단건에서 얻는다 (useConfirmQtyStore.setQtyKey).

// 서버로 보낼 sheet 이름 — PROC_M/API_ID 시트 토큰 = 이 값
export enum SHEETS {
  TREE = 'tree',
  PROCESS = 'process',
  /** 빌드 헤더 단건 — PKG_SDM2010.P_SDM2010_GET_PJT_SAMPLE_BUILD (공유). DPJT_KEY / DPJT_AUTH_TYPE 원천 */
  BUILD = 'build',
  /** 샘플 요청 리스트 — PKG_SDM2030.P_SDM2030_GET_PJT_SAMPLE_DEMAND (커서 3본: 빌드 헤더(미소비) / 수요행 / 진척률) */
  DEMAND = 'demand',
  /** 빌드 생산 총량 — PKG_SDM2040.P_SDM2040_GET_TOTAL_PROD_QTY (커서 1본) + CONFIRM / CANCEL 버튼 */
  QTY = 'qty',
  PIC = 'pic',
}

// ⭐ admin 컬럼 메타(SHEET_COLUMNS SHT_NM) 이름 — PROC_M 시트 토큰(SHEETS)과 축이 다르다.
//   값은 화면설계서 [UI컬럼 및 Measure정의] 시트의 "Sheet Name" 열 그대로 (SDM2030 전례).
export const COLUMN_SHEET = {
  /** 좌측 [1. 샘플 요청 리스트] 그리드 */
  DEMAND: 'Sample Demand',
  /** 우측 [2. 빌드 생산 총량 확정] 그리드 */
  QTY: 'Qty. Confirm',
  /** [2.] 생산량 그리드 아래 예상수율 그리드 (qty 시트 O_CURSOR_YLD — 2026-12-01, SDM2030 과 같은 컴포넌트) */
  YLD: 'Expected Yield',
} as const;
export type ColumnSheet = (typeof COLUMN_SHEET)[keyof typeof COLUMN_SHEET];

// 커서명 (PROC_M RESPONSE_SET 등재)
export enum RESPONSE_SET {
  DATA = 'data',
  /** demand 시트 O_CURSOR_DOWN — 빌드 별 상세 수요 행 */
  DOWN = 'down',
  /** demand 시트 O_CURSOR_RATE — Spec 점검 진척률 */
  RATE = 'rate',
  /** qty 시트 O_CURSOR_YLD — 예상수율 집계 */
  YLD = 'yld',
}

// 버튼 BTN_CD (SCM_ADM_MNU_BTN_MPG_M. SEARCH 는 공통 버튼)
export const BTN = {
  /** 빌드생산총량 확정(저장) — PKG_SDM2040.P_SDM2040_CNFM_TOTAL_PROD_QTY (키 스칼라 + 행 컬럼 '^' 벌크 1건) */
  CONFIRM: 'CONFIRM',
  /** 빌드생산총량 확정 취소 — PKG_SDM2040.P_SDM2040_CANCEL_CNFM_QTY (스칼라 단건) */
  CANCEL: 'CANCEL',
} as const;

// 본 화면이 담당하는 프로세스 단계 코드 (lookup SPMS_DPJT_BUILD_PROCESS — ProcessFlow 선택 표시)
//   ⚠ 설계서·PKG 에 단계 코드가 없어 잠정값 — DB lookup SEGMENT1 실측 후 이 값과 sdm2040/sql/99 를 함께 맞출 것.
export const CURRENT_PROCESS = 'QTY_CNF' as const;

// MSG 매핑 — 기존 코드 재사용 + 취소 confirm 1건 신규 채번 (sdm2040/sql/04)
export const MSG = {
  CONFIRM_CONFIRM: 'MSG01034', // [확정] 버튼 confirm ("확정 하시겠습니까?")
  CANCEL_CONFIRM: 'MSG01452', // [취소] 버튼 confirm ("확정을 취소하시겠습니까?" — 신규. ⚠ DB 채번 충돌 확인)
  SAVED: 'MSG00002', // 처리 성공 (toast)
  SAVE_FAIL: 'MSG00003', // 처리 실패
  NO_CHANGES: 'MSG00004', // 처리된 건 없음 (EVENT 0 허위성공 방지)
  NO_SELECTION: 'MSG00014', // 선택 항목 없음
  PENDING_SEARCH_CONFIRM: 'MSG00703', // 수정 pending 중 Tree 이동 confirm
  REQUIRED_VALUE: 'MSG00429',
  MISS_AUTH_CONFIRM: 'MSG01453',
  SAVE_DATE_VALUE: 'MSG01499',
} as const;
// LBL 매핑 — 재사용(공통 빌드 헤더 LBL01024~01027 / 확정 LBL01034 / 취소 LBL01029 / 샘플 요청 리스트 LBL01042)
//   + SDM2040 신규 채번 LBL01046~01047 (sdm2040/sql/04 — ⚠ DB 채번 충돌 확인. SDM2030 이 LBL01045 까지 예약)
export const LBL = {
  CONFIRM: 'LBL01034', // 확정
  CANCEL: 'LBL00394', // 취소
  DEMAND_TITLE: 'LBL01042', // 1. 샘플 요청 리스트
  QTY_TITLE: 'LBL01146', // 2. 빌드 생산 총량 확정 (신규)
  BUILD_NO: 'LBL01159', // 빌드 No. (신규)
  PROGRESS: 'LBL01033', // 진행률
} as const;

// ===== 샘플 요청 리스트(demand) 그리드 =====
/** 확인 여부 (Checkbox 메타 — 조회 전용 표시. SP 가 내리는 값은 Spec 확인 여부) */
export const DEMAND_CONFIRM_BINDING = 'SPEC_CNF_FLAG' as const;
/** 구분/공정 세로 병합 컬럼 (설계서 GRID LEFT 목업 C 열 병합) */
export const DEMAND_MERGE_BINDINGS = ['OPERATION_ID', 'OPERATION_NAME'] as const;
export const QTY_DATE_BINDING = ['PROD_DATE', 'PROD_COMP_DATE'] as const;

// ===== 생산량(qty) 그리드 =====
/** MERGE_YN='Y' 행(생산 배치수) = 요청수량 구간 가로 병합 (설계서 GRID RIGHT R8/R14) */
export const QTY_MERGE_FLAG_BINDING = 'MERGE_YN' as const;
export const QTY_MERGE_FLAG_ON = 'Y' as const;
export const QTY_MERGE_RANGE = ['REQ_QTY_S_OUT', 'REQ_TOTAL_OUT'] as const;
/** ROW_COLOR 존재 행 = 단위~Loss 포함 생산량 배경색 (SP 배치수 행 '#CCCCCC') */
export const QTY_ROW_COLOR_BINDING = 'ROW_COLOR' as const;
export const QTY_ROW_COLOR_RANGE = ['UOM', 'PRD_QTY_OUT'] as const;
/** 구분 영역 고정 배경색 (SDM2030 승계) */
export const QTY_GUBUN_BINDING = 'GUBUN' as const;
export const QTY_GUBUN_COLOR = '#DDEBF7' as const;
export const QTY_GUBUN_EMPTY = '-' as const;
/** 공정 고정 배경색 (SDM2030 승계) */
export const OPERATION_NAME_BINDING = 'OPERATION_NAME' as const;
export const QTY_MOD_YN = 'MOD_YN' as const;
export const UOM_BINDING = 'UOM' as const;
/** 구분(GUBUN) 세로 병합 */
export const QTY_MERGE_BINDINGS = [QTY_GUBUN_BINDING, OPERATION_NAME_BINDING] as const;
/** 편집 가능 컬럼 — 라인 / 생산일 (설계서 빌드생산총량확정 1.1). 실제 게이트는 메타 INPUT_TP_CD 와 AND */
export const QTY_EDIT_BINDINGS = ['LINE_ID', 'PROD_DATE', 'PROD_COMP_DATE'] as const;
export const QTY_LINE_BINDINGS = ['PLANT_ID', 'LINE_ID', 'PROD_DATE', 'PROD_COMP_DATE'] as const;
/** EOL(F6000) 행 라인 = 같은 관리 No.·공법의 PKG(A9000) 행 라인 자동 (EOL 라인 셀은 편집 잠금) */
export const QTY_LINE_BINDING = 'LINE_ID' as const;
export const QTY_EOL_OPERATION = 'F6000' as const;
export const QTY_PKG_OPERATION = 'A9000' as const;
/** 요청 수량 컬럼 — 하나라도 0 보다 크면 "요청 수량이 입력된 행" = 편집 가능 행 (설계서 1.1) */
/** 기준수율 Loss 포함/미포함 — SP 비율(0.98) → 화면 백분율 '98.00%' (목업 표기. 2026-09-16) */
export const QTY_PERCENT_BINDINGS = ['YIELD_LOSS', 'YIELD_WITHOUT_LOSS'] as const;
/** Loss 포함 생산량 Input/Output — 생산 배치수 행(MERGE_YN='Y') 외에는 반올림 정수 표시 */
export const QTY_INT_BINDINGS = ['PRD_QTY_INP', 'PRD_QTY_OUT'] as const;

/**
 * 숫자·텍스트 혼재 컬럼(메타 FPText) — 값이 숫자로 읽히면 천단위 콤마, 아니면('광폭', 배치수 행 산식 텍스트) 원문 그대로
 *   (2026-09-16 사용자 요청). 환산자 + 요청수량 5컬럼.
 */
export const QTY_REQ_BINDINGS = [
  'CONVERTER',
  'REQ_QTY_S_OUT',
  'REQ_QTY_T_INP',
  'REQ_QTY_T_OUT',
  'REQ_QTY_Z_OUT',
  'REQ_TOTAL_OUT',
] as const;
