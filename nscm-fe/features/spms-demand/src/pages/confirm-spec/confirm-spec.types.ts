// SDM2030 커서 행 타입 — 서버 계약(procedures.d.ts SDM2030)의 화면측 별칭.
//   공용 컴포넌트에 넘기는 행은 그 컴포넌트가 선언한 타입을 재수출해 계약을 한 곳으로 모은다.
import type { SampleProcessRow } from '../../components/sample-process-flow/sampleProcessFlow.utils';
import type { SampleTreeRow } from '../../components/sample-status-tree';

export type TreeRow = SampleTreeRow;
export type ProcessRow = SampleProcessRow;

/** build 시트 data 커서 — 빌드 헤더 단건 (PKG_SDM2010.P_SDM2010_GET_PJT_SAMPLE_BUILD, SDM2010/2020 공유.
 *  SampleBuildHeaderRow 부분집합을 만족한다) */
export interface BuildRow {
  DPJT_KEY: string;
  DPJT_CLASS: string;
  MGMT_USER_ID: string;
  DPJT_CODE: string;
  DPJT_SEQ: string | number;
  DPJT_NAME: string;
  END_CUSTOMER: string;
  STACK_METHOD: string;
  STACK_METHOD_NAME: string;
  DPJT_BUILD_NO: string;
  DPJT_BUILD_STATUS: string;
  DPJT_BUILD_TYPE: string;
  DPJT_BUILD_SEQ: string | number;
  DPJT_BIND_TYPE: string;
  DPJT_BIND_SEQ: string | number;
  NOTE: string;
  DIVISION_ID: string;
  CELL_TYPE: string;
  CELL_TYPE_NAME?: string;
  BIZ_TYPE: string;
  /** 빌드 권한 ADMIN / WRITE / READ — lib/sampleAuth 판정 원천 (2026-09-10) */
  DPJT_AUTH_TYPE?: string;
  [key: string]: string | number | undefined;
}

/** demand 시트 O_CURSOR_DOWN — 빌드 별 상세 수요 행 (좌측 그리드) */
export interface DemandRow {
  DPJT_KEY: string;
  DPJT_CODE: string;
  DPJT_MGMT_NO: string;
  DPJT_USE_TYPE: string;
  DPJT_SAMPLE_SEQ: string | number;
  DPJT_MGMT_VER: string;
  DPJT_MGMT_NO_DISP: string;
  OPERATION_ID: string;
  OPERATION_NAME: string;
  DPJT_USE_TYPE_DETAIL: string;
  REQ_QTY: string | number;
  UOM: string;
  ITEM_ID: string;
  SPEC_CNF_FLAG: string;
  DIVISION_ID: string;
  CELL_TYPE: string;
  BIZ_TYPE: string;
  [key: string]: string | number;
}

/** demand 시트 O_CURSOR_RATE — Spec 점검 진척률 단건 (0~100) */
export interface RateRow {
  SPEC_CONFIRM_RATE: string | number;
  [key: string]: string | number;
}

/** doeflag 시트 O_CURSOR — DOE 등록여부 단건 */
export interface DoeFlagRow {
  DOE_FLAG: string;
  LINK_COL: string;
  [key: string]: string | number;
}

/** spec 시트 O_CURSOR — Spec. 정보 단건 (우측 상단 고정 레이아웃 — sdm2030/SPEC_수정 Layout 참조.xlsx [Sheet2] 매핑) */
export interface SpecRow {
  DPJT_KEY: string;
  DPJT_BUILD_NO: string;
  DPJT_MGMT_NO: string;
  /** 이전/다음 관리 No. — '<' '>' 이동 (빈 값이면 그 방향 버튼 비활성) */
  DPJT_MGMT_NO_PREV: string;
  DPJT_MGMT_NO_NEXT: string;
  ITEM_ID: string;
  CELL_ID: string;
  CASE_NO: string;
  VER_ID_CDN: string;
  CNF_VER_ID_CDN: string;
  /** 미사용 (2026-10-07 레이아웃에서 c-PS 행 삭제 — SP 가 NULL 로 내린다) */
  SPEC_NO: string;
  VER_ID_CPS: string;
  CNF_VER_ID_CPS: string;
  // ===== 전극 (양극 C*/CA* / 음극 A*/AN*) — 레이아웃 최종안 R9~R20 =====
  THERMAL_TYPE: string;
  INPUT_AN_DAM_OPT: string;
  C_INSUL_COAT_GRADE: string;
  C_INSUL_COAT_TYPE: string;
  INPUT_CA_COATING_TYPE: string;
  INPUT_AN_COATING_TYPE: string;
  CA_COAT_TOTAL_WD: string | number;
  AN_COAT_TOTAL_WD: string | number;
  /** 코팅 패턴 / 슬리팅 레인 수 ('2패턴 4레인') */
  CA_COAT_PATTERN: string;
  AN_COAT_PATTERN: string;
  C_PRESS_TYPE: string;
  A_PRESS_TYPE: string;
  CA_SLIT_COAT_W: string | number;
  AN_SLIT_COAT_W: string | number;
  CA_AM1: string;
  CA_AM2: string;
  CA_AM3: string;
  AN_AM1: string;
  AN_AM2: string;
  AN_AM3: string;
  CA_COND1: string;
  CA_COND2: string;
  AN_COND1: string;
  AN_COND2: string;
  CA_BIND1: string;
  CA_BIND2: string;
  AN_BIND1: string;
  AN_BIND2: string;
  CA_ADDI1: string;
  CA_ADDI2: string;
  AN_CMC1: string;
  AN_CMC2: string;
  AN_CMC3: string;
  C_FOIL_TYPE: string;
  A_FOIL_TYPE: string;
  // ===== 조립 — 레이아웃 최종안 R22~R23 =====
  ASSEMBLY_TYPE: string;
  /** 셀 타입 표시명 (lookup SPMS_CELL_STACK_METHOD SEGMENT3) — 코드는 CELL_TYPE_CODE */
  CELL_TYPE: string;
  CELL_TYPE_CODE: string;
  FN_CELL_LEN: string | number;
  FN_CELL_WD: string | number;
  FN_CELL_TH: string | number;
  SAMPLE_WEIGHT: string | number;
  // ===== 배치 수 환산자 (단위 / 양극 / 음극) — 레이아웃 최종안 R25~R38 =====
  BATCH_UNIT: string;
  /** 음극 상층 1batch 고형분량 (M) — 편집 대상 */
  AN_1BATCH_TOP: string | number;
  /** 음극 하층 1batch 고형분량 (N) — 편집 대상 */
  AN_1BATCH_DOWN: string | number;
  BATCH_TOT_UNIT: string;
  /** 양극 Total 1batch 고형분량 (A) — 편집 대상 */
  CA_1BATCH_TOT: string | number;
  /** 음극 Total 1batch 고형분량 (O = M + N) */
  AN_1BATCH_TOT: string | number;
  COAT_LOADING_UNIT: string;
  CA_COAT_LOADING: string | number;
  AN_COAT_LOADING: string | number;
  COAT_WD_UNIT: string;
  CA_COAT_WD: string | number;
  AN_COAT_WD: string | number;
  COAT_LANE_UNIT: string;
  CA_COAT_LANE_CNT: string | number;
  AN_COAT_LANE_CNT: string | number;
  FN_WD_UNIT: string;
  FN_CA_WD: string | number;
  FN_AN_WD: string | number;
  STACK_NO_UNIT: string;
  STACK_NO: string | number;
  STACK_NO_AN: string | number;
  FOIL_W_UNIT: string;
  CA_FOIL_W: string | number;
  AN_FOIL_W: string | number;
  CELL_PANCAKE_UNIT: string;
  CELL_PANCAKE_CA: string | number;
  CELL_PANCAKE_AN: string | number;
  CELL_BATCH_UNIT: string;
  CELL_BATCH_CA: string | number;
  CELL_BATCH_AN: string | number;
  PANCAKE_CELL_UNIT: string;
  PANCAKE_CELL_CA: string | number;
  PANCAKE_CELL_AN: string | number;
  STAND_WD_UNIT: string;
  STAND_WD_CA: string | number;
  STAND_WD_AN: string | number;
  WIDE_WD_UNIT: string;
  WIDE_WD_CA: string | number;
  WIDE_WD_AN: string | number;
  DPJT_AUTH_TYPE: string;
  CELL_MOD_VAL: string;
  CELL_MOD_FLAG: string;
  MOD_PAK_VAL: string;
  MOD_PAK_FLAG: string;
  [key: string]: string | number;
}

/** spec 시트 O_CURSOR_QTY — 생산량 행 (우측 하단 그리드) */
export interface QtyRow {
  DPJT_KEY: string;
  DPJT_BUILD_NO: string;
  DPJT_MGMT_NO: string;
  DIVISION_ID: string;
  STACK_METHOD: string;
  MGMT_TYPE: string;
  GUBUN: string;
  OPERATION_NAME: string;
  OPERATION_ID: string;
  UOM: string;
  CONVERTER: string;
  MOD_CONDITION: string;
  YIELD_LOSS: string | number;
  YIELD_WITHOUT_LOSS: string | number;
  /** 'Y' = 요청수량 구간 가로 병합 행 */
  MERGE_YN: string;
  /** 값이 있으면 단위~Loss 포함 생산량 구간 배경색 (hex) */
  ROW_COLOR: string;
  REQ_QTY_S_OUT: string | number;
  REQ_QTY_T_INP: string | number;
  REQ_QTY_T_OUT: string | number;
  REQ_QTY_Z_OUT: string | number;
  REQ_TOTAL_OUT: string | number;
  /** 재고사용 — 편집 대상 */
  STOCK_QTY: string | number;
  PRD_QTY_INP: string | number;
  PRD_QTY_OUT: string | number;
  [key: string]: string | number;
}

/** spec 시트 O_CURSOR_YLD — 예상수율 집계 행 (생산량 그리드 아래). 수율 2종은 SP 가 ×100 한 백분율 값 */
export interface YldRow {
  DPJT_MGMT_NO: string;
  DIVISION_ID: string;
  STACK_METHOD: string;
  /** 구분 (양극/음극/조립(Half 미포함)/…) */
  YIELD_CAT: string;
  /** Loss 포함 예상수율 (%) */
  YIELD_LOSS: string | number;
  /** Loss 미포함 예상수율 (%) */
  YIELD_WITHOUT_LOSS: string | number;
  OPERATION_SEQ: string | number;
  [key: string]: string | number;
}

/** doe 시트 O_CURSOR — DOE Pivot 셀 1건 (행렬 1칸) */
export interface DoeCellRow {
  GRID_ID: string;
  GRID_NAME: string;
  ROW_ID: string;
  COL_ID: string;
  COL_VAL: string;
  COL_COLOR: string;
  COL_ALIGN: string;
  COL_WIDTH: string | number;
  FONT_COLOR: string;
  FONT_BOLD: string;
  /** 병합 시작 셀의 "ROW_ID_COL_ID" — 같은 값끼리 병합 */
  COL_MERGE: string;
  ROW_MERGE: string;
  [key: string]: string | number;
}

/** 좌측 그리드에서 선택된 수요행 — 우측 [3.] 조회 키 */
export interface SelectedDemand {
  dpjtKey: string;
  dpjtBuildNo: string;
  dpjtMgmtNo: string;
}
