import type { BUCKET } from './ampc.constants';

// 조회조건 (설계서 [개요] 조회 조건 9칸 + Bucket, 요청 2026-12-14). 다중 값은 배열로 두고 조회 때 '^' 로 잇는다
//   (PKG_DMF0086 토큰 구분자). bucket 은 프로시저 인자가 아니다 — 화면이 보일 칸을 고른다(constants BUCKET).
export interface SearchParams {
  divisionId: string;
  versionNo: string;
  fromYyyymm: string;
  toYyyymm: string;
  bucket: BUCKET;
  deptIds: string[];
  endCustomers: string[];
  projectCodes: string[];
  aplCels: string[];
  itemTypes: string[];
  bizTypes: string[];
}

// 그리드 행 — 조회 결과를 ROW_ID(블록 x Measure)로 모아 월 칸(M_YYYYMM) · Year Sum 칸(Y_YYYY)을 펼친 것.
export type AmpcRow = WijmoRowItem;

// 조회 결과 한 칸(세로형 응답 한 줄)에 따라오는 표시 · 편집 정보.
export interface CellMeta {
  // EDIT_YN = Y — 수령금액 · Share 금액의 월 칸
  editable: boolean;
  // MDL_INPUT_YN = Y — 그 달 Model 단위 입력이 있음(파란 글자). Project 블록은 아래 Model 중 하나라도 있으면 Y.
  modelInput: boolean;
  // SRC_TP = P — Model 블록인데 Project 입력 값을 보여 줌(빨간 글자)
  fromProject: boolean;
}

// Measure 메타 (/admin/menu/DMF0086/measure 응답, BE GridMeasure). 이 화면은 자릿수(ATTRIBUTE2)만 쓴다 —
//   Measure 행 · 이름 · 순서는 조회 프로시저가 같은 메타로 만들어 응답에 싣는다.
export interface MeasureMetaRow {
  colNm: string;
  attribute2?: string | null;
  [key: string]: unknown;
}

// main / SPREAD_TITLE_DATE 결과 — 월 칸 · Year Sum 칸 목록.
export interface PeriodColumnRow {
  YYYYMM: string;
  COL_LABEL: string;
  COL_TP: string;
  COLUMN_WIDTH: number | string | null;
}

// version / SEARCH 결과.
export interface VersionRow {
  VERSION_NO: string;
  VERSION_DESCRIPTION: string | null;
  CUTOFF_YYYYMMDD: string | null;
}

// main / SAVE 인자 (칸마다 '^' 로 이은 문자열, PROC_M 순서 1~9). sesUserId 는 BE 가 채운다.
export interface SavePayload {
  levelTp: string;
  divisionId: string;
  deptId: string;
  endCustomer: string;
  projectCode: string;
  itemId: string;
  measure: string;
  yyyymm: string;
  qty: string;
}
