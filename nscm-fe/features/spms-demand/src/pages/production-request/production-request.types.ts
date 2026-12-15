// SDM2010 — 화면 전용 타입. 커서 컬럼 구조는 procedures.d.ts SDM2010 블록과 짝을 맞춘다.
//   Tree/Process 커서는 SDM2020(계획수율)과 계약이 동일 — 좌측 Tree·ProcessFlow 는 공용 컴포넌트를
//   그대로 쓴다 (components/sample-status-tree, components/sample-process-flow).
//   그 공용 컴포넌트가 단일 원천이라 여기서 재정의하지 않는다.
import type { MENU_ID, RESPONSE_SET, SHEETS } from './production-request.constants';

export type TreeRow = ResponseData<MENU_ID, SHEETS.TREE, RESPONSE_SET.DATA>;
export type ProcessRow = ResponseData<MENU_ID, SHEETS.PROCESS, RESPONSE_SET.DATA>;
export type DemandRow = ResponseData<MENU_ID, SHEETS.DEMAND, RESPONSE_SET.DATA>;

/** 샘플 빌드 커서 1행 — 샘플 빌드 등록 패널(조회 모드) */
export interface BuildRow {
  DPJT_CODE: string;
  STACK_METHOD: string;
  STACK_METHOD_NAME: string;
  /** 셀 타입 — 공용 SampleBuildHeader 가 표시한다 (커서에 이름 컬럼이 없어 코드로 표시) */
  CELL_TYPE: string;
  DPJT_BUILD_NO: string;
  DPJT_BUILD_TYPE: string;
  DPJT_BUILD_SEQ: string | number;
  DPJT_BIND_TYPE: string;
  DPJT_BIND_SEQ: string | number;
  NOTE: string;
  /** 빌드 권한 ADMIN / WRITE / READ — lib/sampleAuth 판정 원천 (2026-09-10) */
  REQ_ROUTE: string;
  DPJT_AUTH_TYPE?: string;
  [key: string]: string | number | undefined;
}

/** 샘플 빌드 등록 패널 편집 상태 (Insert View — 설계서 GRID LEFT 시트).
 *  정의는 공용 헤더(components/sample-build-header)가 갖는다 — 편집 위젯이 거기 있어서 단일 원천이다. */
export type { SampleBuildFormState as BuildFormState } from '../../components/sample-build-header';
