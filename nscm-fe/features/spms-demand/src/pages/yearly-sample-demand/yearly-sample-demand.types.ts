import type { MENU_ID, RESPONSE_SET, SHEETS } from './yearly-sample-demand.constants';

// 조회조건 8종 (설계서 개요 B12:H20): 사업부 단일 필수 / 고객·작성 상태 = 멀티('ALL' = 전체) / Project 명 텍스트 /
//   모델 코드 팝업(콤마 다중 허용) / 등록 완료일 From~To 필수(yyyymmdd — 기본 Y-1 ~ Today) / Bucket 단일 필수(기본 M) /
//   My Team 'Y'/'N' (기본 Y). SP 전달은 store setFilter 가 콤마 연결·'YYYY-MM-DD' 변환.
export interface SearchCondition {
  divisionId: string;
  cutoffWeeks: string;
  endCustomers: string; // Multi — 콤마 구분 string, 'ALL' = 전체 (CustomDropdown 계약)
  dpjtName: string;
  planDateFr: string; // yyyymmdd (필수 — 기본 Y-1)
  planDateTo: string; // yyyymmdd (필수 — 기본 Today)
  bucket: string; // 콤보 DpjtGanttBucket 코드 (D/W/M/Q/Y)
}

// GET 커서 row (procedures.d.ts SDM4010 등재 — 프로젝트 × 빌드 1행)
export type GanttCursorRow = ResponseData<MENU_ID, SHEETS.GANTT, RESPONSE_SET.DATA>;

export interface ValidationResult {
  ok: boolean;
  msgId?: string;
}
