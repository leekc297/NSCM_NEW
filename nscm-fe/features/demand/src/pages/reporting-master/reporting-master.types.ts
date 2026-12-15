// 조회조건 6칸 (설계서 7칸에서 기간 삭제, 2026-12-14). 다중 값은 배열로 두고 조회 때 '^' 로 잇는다(PKG_DMF0085 토큰 구분자).
export interface SearchParams {
  divisionId: string;
  deptIds: string[];
  endCustomers: string[];
  projectCodes: string[];
  itemIds: string[];
  aplCels: string[];
}

// 그리드 행 — 조회 결과(o_rc1) 19칸에 화면 내부 칸(CRUD_TYPE)이 더해진다.
export type ReportingMasterRow = WijmoRowItem;

// main / SAVE 인자 (칸마다 '^' 로 이은 문자열, PROC_M 순서 1~6). sesUserId 는 BE 가 채운다.
export interface SavePayload {
  divisionId: string;
  deptId: string;
  endCustomer: string;
  projectCode: string;
  itemId: string;
  aplCel: string;
}
