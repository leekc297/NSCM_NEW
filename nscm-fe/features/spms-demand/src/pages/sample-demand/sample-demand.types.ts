import type { MENU_ID, RESPONSE_SET, SHEETS } from './sample-demand.constants';

// 조회조건 10종 (설계서 개요 B12:H22): 사업부 단일 필수 / 고객·Cut-Off 주차·Plant Site = 멀티('ALL' = 전체) /
//   D-PJT Code 텍스트 / 생산 코드 팝업(콤마 다중 허용) / 등록 요청일·생산 요청일 From~To 필수(yyyymmdd — 기본 Y-1 ~ Today) /
//   All Version·결재 Version 'Y'/'N' (기본 Y). SP 전달은 store setFilter 가 콤마 연결·'YYYY-MM-DD' 변환.
export interface SearchCondition {
  divisionId: string;
  endCustomers: string; // Multi — 콤마 구분 string, 'ALL' = 전체 (CustomDropdown 계약)
  nickName: string;
  cutoffWeeks: string; // Multi — 콤보 SpmsCutoffWeek ('' = 옵션 도착 후 첫 값으로 보정)
  plantIds: string; // Multi — 콤보 SpmsSopPlantByDiv
  modelCode: string;
  prdReqDateFr: string; // yyyymmdd (필수 — 기본 Y-1)
  prdReqDateTo: string; // yyyymmdd (필수 — 기본 Today)
}

// GET 커서 row (procedures.d.ts SDM4020 등재 — 관리번호(DPJT_MGMT_NO) 1행)
export type DemandRow = ResponseData<MENU_ID, SHEETS.DEMAND, RESPONSE_SET.DATA>;
export type OldRow = ResponseData<MENU_ID, SHEETS.OLD_DEMAND, RESPONSE_SET.DATA>;

export interface ValidationResult {
  ok: boolean;
  msgId?: string;
}

export interface SearchOld {
  cutoffVerId: string;
  dpjtKey: string;
  dpjtBuildNo: string;
}
