// SDM2040 커서 행 타입 — 서버 계약(procedures.d.ts SDM2040)의 화면측 별칭.
//   공용 컴포넌트에 넘기는 행은 그 컴포넌트가 선언한 타입을 재수출해 계약을 한 곳으로 모은다.
import type { SampleProcessRow } from '../../components/sample-process-flow/sampleProcessFlow.utils';
import type { SampleTreeRow } from '../../components/sample-status-tree';

export type TreeRow = SampleTreeRow;
export type ProcessRow = SampleProcessRow;

/** build 시트 data 커서 — 빌드 헤더 단건 (PKG_SDM2010.P_SDM2010_GET_PJT_SAMPLE_BUILD 공유.
 *  SampleBuildHeaderRow 부분집합을 만족한다). DPJT_KEY = qty 조회 키 / DPJT_AUTH_TYPE = 편집 권한 */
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
  QTY_CNF_FLAG?: string;
  /** 빌드 권한 ADMIN / WRITE / READ — lib/sampleAuth 판정 원천 */
  DPJT_AUTH_TYPE?: string;
  [key: string]: string | number | undefined;
}

/** demand 시트 O_CURSOR_DOWN — 빌드 별 상세 수요 행 (좌측 그리드, PKG_SDM2030 공유) */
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

/** qty 시트 O_CURSOR — 빌드 단위 생산량 행 (우측 그리드. PKG_SDM2040.P_SDM2040_GET_TOTAL_PROD_QTY) */
export interface QtyRow {
  DPJT_KEY: string;
  DPJT_BUILD_NO: string;
  DPJT_MGMT_NO: string;
  DIVISION_ID: string;
  STACK_METHOD: string;
  /** 관리 구분 C(양극)/A(음극)/… — 확정 SP 키 */
  MGMT_TYPE: string;
  GUBUN: string;
  OPERATION_NAME: string;
  OPERATION_ID: string;
  UOM: string;
  CONVERTER: string;
  MOD_CONDITION: string;
  YIELD_LOSS: string | number;
  YIELD_WITHOUT_LOSS: string | number;
  /** 'Y' = 생산 배치수 행 — 요청수량 구간 가로 병합 + 편집 제외 */
  MERGE_YN: string;
  /** 값이 있으면 단위~Loss 포함 생산량 구간 배경색 (hex) */
  ROW_COLOR: string;
  REQ_QTY_S_OUT: string | number;
  REQ_QTY_T_INP: string | number;
  REQ_QTY_T_OUT: string | number;
  REQ_QTY_Z_OUT: string | number;
  REQ_TOTAL_OUT: string | number;
  STOCK_QTY: string | number;
  PRD_QTY_INP: string | number;
  PRD_QTY_OUT: string | number;
  /** 공정별 생산 정보 — 법인(조회 전용) / 라인·생산일(편집 대상 — 확정 SP 로 저장) */
  PLANT_ID: string;
  LINE_ID: string;
  PROD_DATE: string;
  PROD_COMP_DATE: string;
  MOD_YN: string;
  [key: string]: string | number;
}

/** 우측 [2.] 조회 키 — build 커서의 DPJT_KEY + Tree 선택 빌드 No. */
export interface SelectedQty {
  dpjtKey: string;
  dpjtBuildNo: string;
}
