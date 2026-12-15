// DMF0085 Reporting Master — 82(ESS) 사업부 모델 속성 조회 + Applied Cell 입력 (신규 화면, AS-IS 없음)
//   설계서: 화면설계서_DMF0085_ReportingMaster_v1.xlsx
//   패키지: PKG_DMF0085 (조회 P_DMF0085_GET_RPOT_MST · 저장 P_DMF0085_SAVE_RPOT_MST, 2026-12-09 등록)
export const MENU_ID = 'DMF0085' as const;
export type MENU_ID = typeof MENU_ID;

// 라우팅 시트 = SCM_ADM_MNU_BTN_MPG_M.SHT_NM. 컬럼 메타 SHEET_NAME 과 개인화(SHEET_PRSL_YN) 시트명도 같은 값이다.
export enum SHEETS {
  MAIN = 'main',
  TITLE_SET = 'titleSet',
}

export const RESPONSE_SET = {
  MAIN: 'o_rc1',
  TITLE_SET: 'o_rc1',
} as const;
export type RESPONSE_SET = (typeof RESPONSE_SET)[keyof typeof RESPONSE_SET];

// 이 화면이 다루는 사업부. 설계서 [사업부별 분기] "82 전용"과 PKG_DMF0085 C_DIVISION_82 가 같은 값이다.
//   조회조건 Div 는 권한 사업부 중 이 값만 보여 주고, 없으면 빈 값으로 둔다.
export const SCREEN_DIVISION = '82';

// 조회조건 콤보 — 전부 필터 방식(파라미터 없이 전량, 화면이 buildComboOptions 로 좁힌다). 설계서 [콤보 조회 SQL].
export const SEARCH_COMBO = {
  division: 'FilterMyDivision',
  team: 'FilterTeambyDivision',
  endCustomer: 'FilterEndCustomerByDivision',
  appliedCell: 'FilterAppliedCellByDivision',
} as const;

// 저장 대상 칸 — 키 5칸(사업부 · Team · End Customer · Project · Model) + Applied Cell.
//   저장 인자 이름(SCM_ADM_PROC_M COL_NM)과 그 값을 가진 그리드 칸의 짝이다. 순서는 PROC_M SORT_ORD 1~6.
export const SAVE_COLUMNS = [
  { param: 'divisionId', binding: 'DIVISION_ID' },
  { param: 'deptId', binding: 'DEPT_ID' },
  { param: 'endCustomer', binding: 'END_CUSTOMER' },
  { param: 'projectCode', binding: 'PROJECT_CODE' },
  { param: 'itemId', binding: 'ITEM_ID' },
  { param: 'aplCel', binding: 'APL_CEL' },
] as const;

// 컬럼 개인화(SCM_MST_TITLESET_USER) 조회 · 저장 키 — 조회 · 저장 · 진입 복원이 모두 같은 값을 써야 한다.
export const TITLESET_COLUMN_TYPE = 'C';

// 메시지 코드 — 공용 표준 코드만 쓴다(신규 채번 없음). 문구는 로컬 DB SCM_ADM_MSG_M 에서 확인했다(2026-12-10).
//   저장 검사 문구(MSG01510 · MSG01511 · 100 byte)는 프로시저가 결과 커서 MSG 로 돌려준다.
export const MSG = {
  CONFIRM_SAVE: 'MSG00001', // 저장 하시겠습니까?
  SAVED: 'MSG00002', // 성공적으로 저장되었습니다
  SAVE_FAIL: 'MSG00003', // 저장에 실패하였습니다
  NO_CHANGES: 'MSG00004', // 수정한 내용이 없습니다
  REQUIRE_DIVISION: 'MSG00097', // Division 을 선택하세요
  BUSY: 'MSG00137', // 이전 작업이 아직 실행 중입니다
} as const;
