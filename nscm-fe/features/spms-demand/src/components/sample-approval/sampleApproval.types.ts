// SDM 샘플 품의 공용 커서 행 타입 — 서버 계약(procedures.d.ts SDM2050 / SDM2060)의 화면측 별칭.
//   두 화면이 같은 컬럼을 내리는 커서만 여기 둔다 (SDM2060 의 품의대상 행은 샘플제작정보 컬럼이 더 붙는다 — 인덱스 시그니처로 수용).
//   공용 컴포넌트에 넘기는 행은 그 컴포넌트가 선언한 타입을 재수출해 계약을 한 곳으로 모은다.
import type { SampleProcessRow } from '../sample-process-flow';
import type { SampleTreeRow } from '../sample-status-tree';

export type TreeRow = SampleTreeRow;
export type ProcessRow = SampleProcessRow;

/** aprList 시트 O_CURSOR — [1.] 품의 목록 행 */
export interface AprListRow {
  DPJT_KEY: string;
  DPJT_BUILD_NO: string;
  DPJT_CODE: string;
  /** 품의 Key — approval 조회 P_APR_ID */
  APR_ID: string;
  APR_TIT_NM: string;
  APR_STAT_ID: string;
  APR_STAT_NM: string;
  APR_STAT_COLOR_TYPE: string;
  USER_ID: string;
  USER_INFO: string;
  APR_DTM: string;
  /** 빌드 권한 ADMIN / WRITE / READ — lib/sampleAuth 판정 원천 */
  DPJT_AUTH_TYPE?: string;
  [key: string]: string | number | undefined;
}

/** approval 시트 O_CURSOR — [2. 품의대상] 행 (관리 No. 최신 FINAL_YN='Y') */
export interface TargetRow {
  DPJT_KEY: string;
  DPJT_BUILD_NO: string;
  APR_ID: string;
  /** 품의요청 선택 'Y'/'N' — 유일한 편집 컬럼 */
  CNSN_REQ_CHO_YN: string;
  /** 품의요청 선택 가능 'Y'/'N' — 'N' 이면 체크 잠금 */
  CHECKED_AVAIL_YN?: string;
  DPJT_MGMT_NO: string;
  ITEM_ID: string;
  CELL_ID: string;
  DPJT_USE_TYPE: string;
  DPJT_USE_TYPE_NAME: string;
  DPJT_USE_TYPE_DETAIL: string;
  REQ_ROUTE: string;
  OPERATION_NAME: string;
  REQ_QTY: string | number;
  UOM: string;
  SAMPLE_PROCESS_TYPE: string;
  SAMPLE_PROCESS_TYPE_NAME: string;
  PROCESS_PLAN_DATE: string;
  PIC_USER_ID: string;
  PIC_USER_NAME: string;
  /** 품의여부 'Y'/'N' — 조회 전용 */
  APPROVAL_YN: string;
  SHIP_REQ_DATE: string;
  NOTE: string;
  DIVISION_ID: string;
  CELL_TYPE: string;
  STACK_METHOD: string;
  BIZ_TYPE: string;
  DPJT_CLASS: string;
  DPJT_AUTH_TYPE?: string;
  [key: string]: string | number | undefined;
}

/** approval 시트 O_CURSOR_MID — [3. 샘플 요청정보] 단건 (빌드 헤더 + 개발단계·기타사항). 고정표 2행의 원천 */
export interface DemandInfoRow {
  DPJT_KEY: string;
  DPJT_BUILD_NO: string;
  APR_ID: string;
  DPJT_BUILD_STATUS: string;
  DPJT_BUILD_TYPE: string;
  DPJT_BUILD_SEQ: string | number;
  DPJT_BIND_TYPE: string;
  DPJT_BIND_SEQ: string | number;
  DPJT_NAME: string;
  DPJT_CODE: string;
  DPJT_SEQ: string | number;
  NICK_NAME: string;
  SOP_PLANT_ID: string;
  SOP_PLANT_NAME: string;
  SOP_DATE: string;
  /** 당사 개발단계 — 편집 (콤보 CustDevSp) */
  DEV_SP_CD: string;
  /** 고객 개발단계 — 편집 (콤보 CustDevSp) */
  CUST_DEV_SP_CD: string;
  /** 기타사항 — 편집 (서술형) */
  ETC_MATR: string;
  DPJT_CLASS: string;
  MGMT_USER_ID: string;
  END_CUSTOMER: string;
  STACK_METHOD: string;
  STACK_METHOD_NAME: string;
  CELL_TYPE_NAME: string;
  DIVISION_ID: string;
  CELL_TYPE: string;
  BIZ_TYPE: string;
  DPJT_AUTH_TYPE?: string;
  [key: string]: string | number | undefined;
}

/** approval 시트 O_CURSOR_DOWN — [결재의뢰] 단건 (제목 / 작성자 / 작성일 / 내용) */
export interface ReqApprovalRow {
  APR_TIT_NM: string;
  WRT_USER_ID: string;
  WRT_USER_NM: string;
  WRT_DTM: string;
  /** 내용 — 여러 줄 텍스트 (결재의뢰 작성 SP 가 생성) */
  CTN: string;
  DPJT_KEY: string;
  DPJT_BUILD_NO: string;
  APR_ID: string;
  [key: string]: string | number;
}

/** approval 시트 O_CURSOR_APPROVER / O_CURSOR_NOTIFIER + 팝업 aprLine / notiLine 커서 행 — 결재자·통보자 1인 */
export interface ApprovalUserRow {
  /** 순서 — 기안자 '기안' / 1..n / 마지막 '최종' (FE 재번호 — renumberApprovers) */
  APR_ORD: string | number;
  /** 구분 — 기안자 '기안' / 결재방법 코드 (constants APR_DIVS) / 통보 */
  APR_DIVS: string;
  USER_ID: string;
  USER_NAME: string;
  JOB_CODE: string;
  JOB_NAME: string;
  DEPT_ID: string;
  DEPT_NAME: string;
  [key: string]: string | number;
}

export interface PicUserRow {
  USER_ID: string;
  USER_NAME: string;
  JOB_CODE: string;
  JOB_NAME: string;
  DEPT_ID: string;
  DEPT_NAME: string;
  [key: string]: string | number;
}

/** aprLineList 시트 O_CURSOR — 사용자 결재선 리스트 1행 */
export interface AprLineListRow {
  APR_LN_CD: string;
  APR_LN_NM: string;
  [key: string]: string | number;
}

/** approval 조회 키 — Tree 선택 빌드 + 목록에서 고른 품의 Key ('TEMP…' = 신규품의 작성) */
export interface SelectedApproval {
  dpjtCode: string;
  dpjtBuildNo: string;
  aprId: string;
}

export interface SelectedPicuser {
  dpjtKey: string;
  dpjtBuildNo: string;
  dpjtBuildProcess: string;
  sesDivisionId: string;
}

/** [3. 샘플 요청정보] 편집 초안 — 당사/고객 개발단계 드롭다운 + 기타사항 (결재의뢰 작성 SP IN P_DEV_SP_CD / P_CUST_DEV_SP_CD / P_ETC_MATR) */
export interface DemandInfoDraft {
  devSpCd: string;
  custDevSpCd: string;
  etcMatr: string;
}

/** [결재의뢰] 편집 초안 — 제목 / 내용 (임시저장·결재요청 SP IN P_APPR_TITLE / P_FORM_EDITOR_DATA) */
export interface ReqApprovalDraft {
  aprTitNm: string;
  ctn: string;
}

/** [결재의뢰] 첨부 — BE /approval-file 목록 행 (첨부한 순서) */
export interface ApprovalFileRow {
  ATCH_FILE_ID: string;
  ATCH_FILE_SAVE_NM: string;
  ATCH_FILE_SIZE: number;
  /** 업로드 일시 'YYYY-MM-DD HH24:MI' (BE selectApprovalFileList) */
  SLOT: string;
  UPLOAD_DTM: string;
  [key: string]: string | number;
}

export interface CutoffRow {
  CHECKED_FLAG: string;
  CUTOFF_VER_ID: string;
  CUTOFF_VER_NM: string;
  DISABLED_FLAG: string;
  [key: string]: string;
}
