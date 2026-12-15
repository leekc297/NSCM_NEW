// 조회조건 (설계서 [개요] 조회 조건 7칸). 다중 값은 배열로 두고 조회 때 '^' 로 잇는다(PKG_DMF0087 토큰 구분자).
//   itemId 는 Model 코드 부분 일치 한 값(입력창)이다.
export interface SearchParams {
  divisionId: string;
  versionNo: string;
  deptIds: string[];
  endCustomers: string[];
  projectCodes: string[];
  itemId: string;
  aplCels: string[];
}

// 그리드 행 — 조회 결과(o_rc1) 41칸에 화면 내부 칸(EDIT_FLAG · CRUD_TYPE)이 더해진다.
export type SalesPriceSchemeRow = WijmoRowItem;

// version / SEARCH 결과.
export interface VersionRow {
  VERSION_NO: string;
  VERSION_DESCRIPTION: string | null;
  CUTOFF_YYYYMMDD: string | null;
  SCMA_YN: string | null;
}

// 양극재 관세 칸 하나 — 룩업 DMF0087_TARIFF_CTRY 한 행(CODE = 데이터 칸, NAME = 칸 제목).
export interface TariffColumn {
  binding: string;
  label: string;
}

// main / SAVE 인자 (칸마다 '^' 로 이은 문자열, PROC_M 순서 1 ~ 29). sesUserId 는 BE 가 채운다.
export interface SavePayload {
  versionNo: string;
  divisionId: string;
  projectCode: string;
  scmSiteId: string;
  itemId: string;
  incoterms: string;
  fcstType: string;
  currency: string;
  domExp: string;
  bsPrc: string;
  prcIcr: string;
  ampcShrAmt: string;
  sw: string;
  metalItpr: string;
  dutyItpr: string;
  whCst: string;
  dtbnCst: string;
  etcCst: string;
  etcRsn: string;
  camrDty1: string;
  camrDty2: string;
  camrDty3: string;
  camrDty4: string;
  camrDty5: string;
  camrDty6: string;
  camrDty7: string;
  camrDty8: string;
  camrDty9: string;
  camrDty10: string;
}
