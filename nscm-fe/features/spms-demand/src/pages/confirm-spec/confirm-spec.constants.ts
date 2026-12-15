// SDM2030 화면의 이름표 — 다른 모든 파일이 여기서 import 한다.

// 화면 고유 ID. BE API 경로(/admin/menu/SDM2030/column)와 procedures.d.ts 의 RawProcedureMap 키의 기준.
export const MENU_ID = 'SDM2030' as const;
export type MENU_ID = typeof MENU_ID;

export const MENU_ID2010 = 'SDM2010' as const;
export type MENU_ID2010 = typeof MENU_ID2010;

// SDM2030 Confirm Spec. (샘플 수요 > 샘플제작 요청 > Spec. — ROUTE_PATH 'spms-demand/confirm-spec').
//   ⭐ 정본 원천 = `sdm2030/SDM2030_ConfirmSpec_화면설계서_20260902.xlsx` + 사내 DB `sdm2030/SDM2030_PKG.txt`.
//   조회조건(SearchArea) 없음 — 좌측 샘플 현황 Tree(SDM2010 공유)의 빌드 No. 선택이 조회 트리거.
//   구성 = Tree + ProcessFlow(SDM2010 공유) + [1. 샘플 요청 리스트] 패널(빌드 헤더 + 수요 그리드 + 진척률)
//     + [2. DOE 상세](등록여부 + 검색 아이콘 → DOE 상세 팝업)
//     + 우측: 관리 No. 헤더(이동 '<' '>' + [저장][확인] / [취소] 택일 — 좌측 선택 행 확인값 기준, 아래 구분선) 고정 — 그 아래 스크롤 1개에
//       [3. 샘플별 SPEC] Spec. 정보 고정 레이아웃 + [4. 샘플별 생산 수량 점검] 생산량 그리드(재고사용 저장) (2026-09-10 사용자 요청).
//     Spec. 정보 레이아웃 = sdm2030/SPEC_수정 Layout 참조.xlsx [GRID RIGHT] '*최종안' + [Sheet2] 컬럼 매핑 (2026-10-07).
//   ⚠ tree / process / build 시트: SDM2010/SDM2020 과 SP 자체를 공유 — PKG_SDM2010.P_SDM2010_GET_PJT_SAMPLE_TREE /
//     _PROCESS / _BUILD (build 는 2026-09-10 전환 — 세 화면 빌드 헤더 SP 통일. sdm2030/sql/01·02).
//     demand 시트 O_CURSOR(빌드 헤더 단건)는 더 이상 화면이 소비하지 않는다 (down/rate 만).
//   ⚠ SP 현황 (2026-09-08 실측): spec/qty 커서와 진척률(O_CURSOR_RATE 66 고정), 수요행 SPEC_CNF_FLAG('N' 하드코딩)는
//     아직 목업(FROM DUAL)이다. 컬럼 계약은 확정이라 FE 는 그대로 붙이고, 값만 실데이터 전환 시 채워진다.

// 서버로 보낼 sheet 이름 — PROC_M/API_ID 시트 토큰 = 이 값
export enum SHEETS {
  TREE = 'tree',
  PROCESS = 'process',
  /** 빌드 헤더 단건 — PKG_SDM2010.P_SDM2010_GET_PJT_SAMPLE_BUILD (SDM2010/SDM2020 공유) */
  BUILD = 'build',
  /** 샘플 요청 리스트 — P_SDM2030_GET_PJT_SAMPLE_DEMAND (커서 3본: 빌드 헤더(미소비) / 수요행 / 진척률) */
  DEMAND = 'demand',
  /** DOE 등록여부 — P_SDM2030_GET_DOE_FLAG */
  DOEFLAG = 'doeflag',
  /** Spec. + 생산량 — P_SDM2030_GET_SPEC_N_PROD_QTY (커서 2본: Spec. 단건 / 생산량 행) */
  SPEC = 'spec',
  /** DOE 상세 팝업 Pivot — P_SDM2030_GET_DOE_SHEET */
  DOE = 'doe',
  PIC = 'pic',
}

// ⭐ admin 컬럼 메타(SHEET_COLUMNS SHT_NM) 이름 — PROC_M 시트 토큰(SHEETS)과 축이 다르다.
//   SP 1본(demand)이 커서 3본을 내리는데 그리드는 각각 따로라 컬럼 메타 시트도 따로다.
//   값은 화면설계서 [UI컬럼 및 Measure정의] 시트의 "Sheet Name" 열 그대로 (SDM1020 'Project List' 전례).
export const COLUMN_SHEET = {
  /** 좌측 [1. 샘플 요청 리스트] 그리드 */
  DEMAND: 'Sample Demand',
  /** 우측 [3.] 하단 생산량 그리드 */
  QTY: 'Qty. Confirm',
  /** 생산량 그리드 아래 예상수율 그리드 (2026-12-01 — sdm2030/sql/07) */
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
  /** spec 시트 O_CURSOR_QTY — 생산량 행 */
  QTY = 'qty',
  /** spec 시트 O_CURSOR_YLD — 예상수율 집계 행 (sdm2030/sql/06 PROC_M 등재) */
  YLD = 'yld',
}

// 버튼 BTN_CD (SCM_ADM_MNU_BTN_MPG_M. SEARCH/EXCEL/FILTER/SORT 는 공통 버튼)
export const BTN = {
  /** Spec. 저장 — PKG_SDM2030.P_SDM2030_SAVE_SPEC_N_PROD_QTY (스칼라 단건 — 배치 수 환산자 1batch 고형분량 3칸. 2026-10-07 추가) */
  SAVE: 'SAVE',
  /** Spec. 확정 — PKG_SDM2030.P_SDM2030_CNF_SPEC_ONLY (스칼라 단건 — 확인 c-DN 버전만. 2026-10-07 CNF_SPEC_N_PROD_QTY 에서 교체) */
  CONFIRM: 'CONFIRM',
  /** Spec. 확인 취소 — PKG_SDM2030.P_SDM2030_CANCEL_CNFM_SPEC (스칼라 단건 — 선택 관리 No. 1건. 2026-09-16 추가) */
  CANCEL: 'CANCEL',
  /** 생산량 재고사용 저장 — PKG_SDM2030.P_SDM2030_SAVE_OPER_STOCK_QTY ('^' 벌크 1건. [저장] 이 SAVE 와 함께 부른다) */
  SAVE_STOCK: 'SAVESTOCK',
  /** DOE 상세 저장 — PKG_SDM2030.P_SDM2030_SAVE_DOE_SHEET ('^' 벌크 1건 — 전 행렬 전송) */
  SAVE_DOE: 'SAVEDOE',
} as const;

// 본 화면이 담당하는 프로세스 단계 코드 (lookup SPMS_DPJT_BUILD_PROCESS — ProcessFlow 선택 표시)
export const CURRENT_PROCESS = 'SPEC' as const;

// MSG 매핑 — 기존 코드 재사용 + 취소 confirm 1건 (SDM2040 과 같은 ID — sdm2030/sql/04·sdm2040/sql/04 어느 쪽이 먼저 등록해도 같은 문구)
export const MSG = {
  SAVE_CONFIRM: 'MSG00001', // 저장 confirm
  SPEC_CONFIRM: 'MSG01034', // [확인](확정) 버튼 confirm
  CANCEL_CONFIRM: 'MSG01452', // [취소] 버튼 confirm ("확정을 취소하시겠습니까?" — 2026-09-16 추가. ⚠ DB 채번 충돌 확인)
  SAVED: 'MSG00002', // 저장 성공 (toast)
  SAVE_FAIL: 'MSG00003', // 저장 실패
  NO_CHANGES: 'MSG00004', // 수정된 내용 없음 (EVENT 0 허위성공 방지 겸용)
  NO_SELECTION: 'MSG00014', // 선택 항목 없음
  PENDING_SEARCH_CONFIRM: 'MSG00703', // 수정 pending 중 Tree 이동/관리No. 전환 confirm
  NOT_SPEC: 'MSG01456',
  REQUIRED_VALUE: 'MSG00429',
  NOT_STOCK_QTY: 'MSG01460',
  MISS_AUTH_CONFIRM: 'MSG01453',
  CASE_NO_CONFIRM: 'MSG01501',
} as const;

// LBL 매핑 — 재사용(공통 빌드 헤더 LBL01024~01027/01030/01035) + SDM2030 신규 채번 LBL01036~
export const LBL = {
  SAVE: 'LBL00395', // 저장
  CONFIRM: 'LBL01034', // 확인/확정
  CANCEL: 'LBL00394', // 취소 (재사용 — SDM2040 과 같은 라벨)
  // ⚠ ID 는 실제 DB 채번(sdm2030/MSG_M_SDM2030.sql, 2026-09-09) 기준 — 설계 초안 순서와 다르다
  DEMAND_TITLE: 'LBL01042', // 1. 샘플 요청 리스트 (신규)
  DOE_TITLE: 'LBL01038', // 2. DOE 상세 (신규)
  QTY_TITLE: 'LBL01040', // 4. 샘플별 생산 수량 점검 (신규 — 2026-09-10 번호 3→4, 그리드 영역)
  SPEC_TITLE: 'LBL01045', // 3. 샘플별 SPEC (신규 2026-09-10 — ⚠ DB 미채번. 충돌 확인 후 04_SDM2030_label.sql 에 등록할 것)
  DOE_REGISTERED: 'LBL01036', // 등록여부 (신규)
  MGMT_NO: 'LBL01043', // 관리 No. (신규)
  CONFIRM_VERSION: 'LBL01039', // 확인버전 (신규)
  ROW_ADD: 'LBL01037', // 행추가 (신규)
  COL_ADD: 'LBL01041', // 열추가 (신규)
  ROW_REMOVE: 'LBL01139', // 행제거 (신규 2026-09-16 — ⚠ DB 미채번. sdm2030/sql/04 에 등록, SDM2040 이 LBL01046~01047 사용)
  COL_REMOVE: 'LBL01140', // 열제거 (신규 2026-09-16 — ⚠ DB 미채번. sdm2030/sql/04)
  PROGRESS: 'LBL01033', // 진행률
  EXCEL_DOWNLOAD: 'LBL00346', // Excel
  PRO_CODE: 'LBL01237',
  CELL_CODE: 'LBL01238',
  ELECTRODE: 'LBL01239',
  ANODE: 'LBL01240',
  SILV_SCR: 'LBL01241',
  STACT_MET: 'LBL01025',
  CELL_TYPE: 'LBL01253',
  BATCH_CNT: 'LBL01258',
  UNIT: 'LBL01259',
  C_DN: 'LBL01260',
  MOD_PAC: 'LBL01277',
} as const;

// ===== 샘플 요청 리스트(demand) 그리드 =====
/** 생산코드 셀 클릭 = 우측 [3.] 조회 트리거 (설계서 샘플요청리스트 1.1) */
export const DEMAND_ITEM_BINDING = 'ITEM_ID' as const;
/** 관리 No. 표시 컬럼 — 우측 조회 키 DPJT_MGMT_NO 의 표시값. 셀 클릭 = 생산코드와 같은 조회 트리거 (2026-09-16 사용자 요청) */
export const DEMAND_MGMT_NO_BINDING = 'DPJT_MGMT_NO_DISP' as const;
/** 확인 여부 (Checkbox 메타 — 조회 전용 표시). 선택 행의 이 값이 우측 [확인]/[취소] 택일 기준 (2026-09-16 사용자 요청) */
export const DEMAND_CONFIRM_BINDING = 'SPEC_CNF_FLAG' as const;
export const DEMAND_CONFIRM_ON = 'Y' as const;
/** 구분/공정 세로 병합 컬럼 (설계서 GRID LEFT 목업 C 열 병합) */
export const DEMAND_MERGE_BINDINGS = ['OPERATION_ID', 'OPERATION_NAME'] as const;

// ===== 생산량(qty) 그리드 =====
/** MERGE_YN='Y' 행 = 요청수량 구간 가로 병합 (설계서 샘플생산수량 점검 2.2) */
export const QTY_MERGE_FLAG_BINDING = 'MERGE_YN' as const;
export const QTY_MERGE_FLAG_ON = 'Y' as const;
export const QTY_MERGE_RANGE = ['REQ_QTY_S_OUT', 'REQ_TOTAL_OUT'] as const;
/** ROW_COLOR 존재 행 = 단위~Loss 포함 생산량 배경색 (설계서 2.3) */
export const QTY_ROW_COLOR_BINDING = 'ROW_COLOR' as const;
export const QTY_ROW_COLOR_RANGE = ['UOM', 'PRD_QTY_OUT'] as const;
/** 구분 영역 고정 배경색 (설계서 2.4) — 목업의 '구분' 한 블록 = GUBUN + OPERATION_NAME 두 컬럼 (헤더는 메타 라벨을 '구분' 으로 통일해 병합) */
export const QTY_GUBUN_BINDING = 'GUBUN' as const;
export const QTY_GUBUN_COLOR = '#DDEBF7' as const;
/** 구분 없음 값 — SP 가 양극/음극/라미 외 공정에 '-' 를 내린다. 이 행은 구분+공정을 가로 병합해 공정명만 보인다 (목업 Stacking~모듈/팩. 2026-09-16) */
export const QTY_GUBUN_EMPTY = '-' as const;
/** 공정명 — 구분 블록의 오른쪽 칸 (메타 라벨 '구분', 배경 하늘색) */
export const QTY_OPERATION_NAME_BINDING = 'OPERATION_NAME' as const;
/** 기준수율 Loss 포함/미포함 — SP 비율(0.98) → 화면 백분율 '98.00%' (목업 표기. 2026-09-16) */
export const QTY_PERCENT_BINDINGS = ['YIELD_LOSS', 'YIELD_WITHOUT_LOSS'] as const;
/**
 * 숫자·텍스트 혼재 컬럼(메타 FPText) — 값이 숫자로 읽히면 천단위 콤마, 아니면('광폭', 배치수 행 산식 텍스트) 원문 그대로
 *   (2026-09-16 사용자 요청). 환산자 + 요청수량 5컬럼.
 */
export const QTY_THOUSANDS_BINDINGS = [
  'CONVERTER',
  'REQ_QTY_S_OUT',
  'REQ_QTY_T_INP',
  'REQ_QTY_T_OUT',
  'REQ_QTY_Z_OUT',
  'REQ_TOTAL_OUT',
] as const;
/** 편집 가능 컬럼 — 재고사용 (설계서 2.1). 실제 게이트는 메타 INPUT_TP_CD 와 AND */
export const REQ_TOTAL_OUT_BINDING = 'REQ_TOTAL_OUT' as const;
export const PRD_QTY_OUT_BINDING = 'PRD_QTY_OUT' as const;
export const UOM_BINDING = 'UOM' as const;
export const QTY_STOCK_BINDING = 'STOCK_QTY' as const;
/** 구분(GUBUN) 세로 병합 */
export const QTY_MERGE_BINDINGS = [QTY_GUBUN_BINDING, QTY_OPERATION_NAME_BINDING] as const;

// ===== 예상수율(yld) 그리드 — 생산량 그리드 아래 (2026-12-01) =====
/** 구분 — 셀 배경 = 컬럼 헤더색 */
export const YLD_CAT_BINDING = 'YIELD_CAT' as const;
/** Loss 포함 / 미포함 — SP 가 ×100 한 백분율. 값만큼 셀 배경에 진행률 막대 */
export const YLD_BAR_BINDINGS = ['YIELD_LOSS', 'YIELD_WITHOUT_LOSS'] as const;

// ===== DOE 상세 팝업 (Pivot) =====
/** Pivot 행/열 축 + 값·서식 컬럼 (P_SDM2030_GET_DOE_SHEET 커서 계약) */
export const DOE = {
  ROW_ID: 'ROW_ID',
  COL_ID: 'COL_ID',
  COL_VAL: 'COL_VAL',
  COL_COLOR: 'COL_COLOR',
  COL_ALIGN: 'COL_ALIGN',
  COL_WIDTH: 'COL_WIDTH',
  FONT_COLOR: 'FONT_COLOR',
  FONT_BOLD: 'FONT_BOLD',
  COL_MERGE: 'COL_MERGE',
  ROW_MERGE: 'ROW_MERGE',
} as const;
/** FONT_BOLD 참값 */
export const DOE_BOLD_ON = 'Y' as const;
/** DOE 상세 첫 등록(커서 0건) 시 화면이 미리 깔아 주는 빈 행렬 — 열 A~G(7) × 행 1~16 (2026-09-16 사용자 요청) */
export const DOE_DEFAULT_COLS = 7 as const;
export const DOE_DEFAULT_ROWS = 16 as const;
/** DOE 등록여부 커서 값 */
export const DOE_FLAG_ON = 'Y' as const;
