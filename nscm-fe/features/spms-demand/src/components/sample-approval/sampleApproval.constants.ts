// SDM 샘플 품의 공용 이름표 — SDM2050 요청 품의(sample-req-approval) / SDM2060 제작 품의(sample-prod-approval).
//   두 화면은 같은 골격(Tree + ProcessFlow + [제작/요청품의 목록] [품의대상] [샘플 요청정보] … [결재의뢰] + 결재자/통보자 팝업)이고
//   임시저장·결재요청·취소·결재선/통보선 SP 를 PKG_SDM2050 에서 같이 쓴다 (sdm2060 설계서 [품의대상]/[결재자지정 팝업] 프로시저 표).
//   화면별로 다른 것(MENU_ID · 목록/상세 조회 SP · 결재의뢰 작성 IN · ProcessFlow 단계 코드 · 섹션 제목)은 각 화면 constants 에 둔다.

/** 이 공용 모듈을 쓰는 화면 — 팝업·저장 호출의 menuId (procedures.d.ts 의 SDM2050 / SDM2060 블록이 같은 시트 키를 가져야 한다) */
export type SampleApprovalMenuId = 'SDM2050' | 'SDM2060';

export type PicUserMenuId = 'SDM2010';

// 서버로 보낼 sheet 이름 — PROC_M/API_ID 시트 토큰 = 이 값 (두 화면 같은 토큰. SP 는 화면 sql/01 이 시트마다 배선)
export enum APPROVAL_SHEETS {
  TREE = 'tree',
  PROCESS = 'process',
  /** [1.] 품의 목록 (커서 data) — 화면별 SP */
  APR_LIST = 'aprList',
  /** [2.~] 품의 상세 (커서 여러 본) + CREATE(결재의뢰 작성) / SAVE(임시저장) / REQUEST(결재요청) / CANCEL(취소) 버튼 */
  APPROVAL = 'approval',
  /** SDM2050 [결재의뢰 작성] — 품의 제목·내용 생성 P_SDM2050_SAVE_APPROVAL_CONTENTS (CREATE) */
  APR_CONTENTS = 'aprContents',
  /** 결재자 지정 팝업 — 결재선 정보 P_SDM2050_GET_APPROVAL_LINE (SEARCH) / P_SDM2050_SAVE_APPROVAL_LINE (SAVE) */
  APR_LINE = 'aprLine',
  /** 결재자 지정 팝업 — 사용자 결재선 리스트 P_SDM2050_GET_APPROVAL_LINE_LIST (SEARCH) / 결재선명 저장 P_SDM2050_SAVE_APPROVAL_LINE_LIST (SAVE) */
  APR_LINE_LIST = 'aprLineList',
  /** 결재자 지정 팝업 — 사용자 결재선 콤보 선택 시 그 결재선 불러오기 P_SDM2050_GET_MY_APPROVAL_LINE (SEARCH) */
  MY_APR_LINE = 'myAprLine',
  /** 통보자 지정 팝업 — 통보선 정보 P_SDM2050_GET_NOTIFIER_LINE (SEARCH) / P_SDM2050_SAVE_NOTIFIER_LINE (SAVE) */
  NOTI_LINE = 'notiLine',
  POPPIC = 'poppic',
  CUTOFF = 'cutoff',
}
// ⭐ admin 컬럼 메타(SHEET_COLUMNS SHT_NM) 이름 — 두 화면 설계서 [UI컬럼 및 Measure정의] 의 "Sheet Name" 이 같다.
//   팝업의 조직도/사용자 목록('POP1/POP2 Tree', 'POP1/POP2 User List')은 SDM1010 메타를 재사용한다.
export const APPROVAL_COLUMN_SHEET = {
  /** [1.] 품의 목록 그리드 */
  APR_LIST: 'Approval List',
  /** [2. 품의대상] 그리드 */
  TARGET: 'Approval Target',
  /** [결재의뢰] 결재자 정보 / 통보자 정보 그리드 (설계서가 두 커서에 같은 시트명을 쓴다) */
  USER_LIST: 'Approval User List',
  /** [결재의뢰] 첨부파일 목록 그리드 (ApprovalFileBox) */
  FILE_LIST: 'Approval File List',
  /** 결재자 지정 팝업 — 결재선 정보 그리드 */
  POP_APPROVER: 'POP1 Approver List',
  /** 통보자 지정 팝업 — 통보자 그리드 */
  POP_NOTIFIER: 'POP2 Approver List',
} as const;

// 버튼 BTN_CD (SCM_ADM_MNU_BTN_MPG_M. SEARCH 는 공통 버튼)
export const APPROVAL_BTN = {
  /** 결재의뢰 작성 — 화면별 SAVE_CREATE_APPROVAL (체크 관리 No. ',' 리스트 + 입력값) */
  CREATE: 'CREATE',
  /** 임시저장 — PKG_SDM2050.P_SDM2050_SAVE_SAMPLE_REQ_APPROVAL (키 스칼라) */
  SAVE: 'SAVE',
  /** 결재요청 — PKG_SDM2050.P_SDM2050_CNF_SAMPLE_REQ_APPROVAL (키 스칼라 — BE /approval-request 가 전자결재 전송까지) */
  REQUEST: 'REQUEST',
  /** 취소 — PKG_SDM2050.P_SDM2050_CANCEL_REQ_APPROVAL (키 스칼라 — SP 는 APR_STAT_ID 'TEMP' 품의만 삭제) */
  CANCEL: 'CANCEL',
  /** 사용자 결재선 삭제 (aprLineList) — PKG_SDM2050.P_SDM2050_DELETE_APPROVAL_LINE_LIST (결재선 코드 스칼라) */
  DELETE: 'DELETE',
} as const;

// MSG 매핑 — 전부 기존 코드 재사용 (신규 채번 없음 — 다국어는 사용자 영역)
export const APPROVAL_MSG = {
  SAVE_CONFIRM: 'MSG00001', // 저장 confirm
  CANCEL_CONFIRM: 'MSG00683', // [취소] confirm — 기존 '삭제 하시겠습니까?' 재사용 (SP 가 품의를 DELETE)
  SAVED: 'MSG00002', // 처리 성공 (toast)
  SAVE_FAIL: 'MSG00003', // 처리 실패
  NO_CHANGES: 'MSG00004', // 처리된 건 없음 (EVENT 0 허위성공 방지)
  NO_SELECTION: 'MSG00014', // 선택 항목 없음
  PENDING_SEARCH_CONFIRM: 'MSG00703', // 수정 pending 중 Tree 이동 confirm
  USER_ALREADY_IN_LIST: 'MSG00715', // 사용자는 입력 리스트에 이미 존재합니다 (팝업 (+) 중복)
  USER_KEYWORD_REQUIRED: 'MSG00717', // 사용자ID 혹은 이름을 입력해주세요
  DELETE_CONFIRM: 'MSG00683', // [결재의뢰] 첨부 삭제 confirm — '삭제 하시겠습니까?'
  FILE_TOO_LARGE: 'MSG01085', // 첨부 파일 용량 크기가 한도{0}를 초과하였습니다. (SPL1010·SDM3010 재사용)
  DOWNLOAD_FAIL: 'MSG01455', // 첨부파일 다운로드 실패 (SPL1010·SDM3010 재사용)
  MAXIMUM: 'MSG01475', //최대 5인 선택 가능 합니다.
} as const;

// LBL 매핑 — 전부 기존 코드 재사용
export const APPROVAL_LBL = {
  CANCEL: 'LBL00394', // 취소
  SAVE: 'LBL00395', // 저장
  USER_SEARCH: 'LBL00339', // User ID(Name)
  SEARCH: 'LBL00664', // Search
  USER_LIST: 'LBL00866', // User List (팝업 "목록")
  APR_STAT_WRITING: 'MSG01470', // ⚠ 채번 필요 — 신규품의 임시 행 상태 '작성중'
  PROJECT_NAME: 'LBL01182', //'프로젝트 명',
  NICK_NAME: 'LBL00767', //'Nickname',
  SOP_PLANT: 'LBL01183', //'SOP 생산지',
  SOP_DATE: 'LBL01184', //'SOP 일정',
  DEV_SP: 'LBL01186', //'당사 개발단계',
  CUST_DEV_SP: 'LBL01185', //'고객 개발단계',
  ETC_MATR: 'LBL01187', //'기타사항',
  APR_TITLE: 'LBL00397', //'제목',
  WRITER: 'LBL01188', //'작성자',
  WRITE_DATE: 'LBL01189', //'작성일',
  CONTENT: 'LBL01190', //'내용',
  APPROVER_INFO: 'LBL01191', //'결재자\n정보',
  NOTIFIER_INFO: 'LBL01192', //'통보자\n정보',
  APPROVER_POPUP_TITLE: 'LBL01179', //'결재자 지정',
  NOTIFIER_POPUP_TITLE: 'LBL01173', //'통보자 지정',
  APPROVAL_LINE_INFO: 'LBL01193', //'결재선 정보',
  USER_APPROVAL_LINE: 'LBL01194', //사용자 결재선',
  APPROVAL_LINE_NAME: 'LBL01195', //'결재선명',
  APPROVAL_METHOD: 'LBL01196', //'결재방법',
  DRAG_HINT: 'MSG01468', //'ⓘ결재자 순서 변경은 Drag & Drop 으로 가능합니다.',
  NOTIFIER_LIST: 'LBL01197', //'통보자',
  RESET: 'LBL01198', //'초기화',
  DELETE: 'LBL00407', //'삭제',
  SELECT_PLACEHOLDER: 'LBL01199', //'-- 선택 --',
  CONFIRM_DELETE_LINE: 'MSG01465', //'선택한 결재선을 삭제하시겠습니까?',
  LINE_NAME_REQUIRED: 'MSG01466', //'결재선명을 입력해주세요.',
  LINE_NOT_SELECTED: 'MSG01467', //'결재선을 선택해주세요.',
  ATTACH_FILE: 'LBL01204', //'첨부파일' ([결재의뢰] 첨부 행 라벨 · 클립 버튼 툴팁, SDM3010 과 같은 플레이스홀더)
  PIC_POPUP_TITLE: 'LBL01203', //'관리자 지정',
  PIC_LIST: 'LBL01235', //'관리자',
  ATTACH_DOWNLOAD: 'LBL01214', //'다운로드' ([결재의뢰] 첨부 박스 버튼)
  ATTACH_ADD: 'LBL01215', //'파일추가'
  ATTACH_DELETE: 'LBL01216', //'파일삭제'
} as const;

// ⚠ i18n 미채번 문구 — SDM2050 에서 옮겨 온 리터럴 그대로 (값 변경 없음 — t() 로 바꾸면 미채번 fallback '_' 가 화면에 보인다).
//   사용자가 LBL/MSG 를 채번하면 이 표만 t(ID, '_문구') 로 바꾼다.
export const APPROVAL_TEXT = {
  PROJECT_NAME: '프로젝트 명',
  NICK_NAME: 'Nickname',
  SOP_PLANT: 'SOP 생산지',
  SOP_DATE: 'SOP 일정',
  DEV_SP: '당사 개발단계',
  CUST_DEV_SP: '고객 개발단계',
  ETC_MATR: '기타사항',
  APR_TITLE: '제목',
  WRITER: '작성자',
  WRITE_DATE: '작성일',
  CONTENT: '내용',
  APPROVER_INFO: '결재자\n정보',
  NOTIFIER_INFO: '통보자\n정보',
  APPROVER_POPUP_TITLE: '결재자 지정',
  NOTIFIER_POPUP_TITLE: '통보자 지정',
  APPROVAL_LINE_INFO: '결재선 정보',
  USER_APPROVAL_LINE: '사용자 결재선',
  APPROVAL_LINE_NAME: '결재선명',
  APPROVAL_METHOD: '결재방법',
  DRAG_HINT: 'ⓘ결재자 순서 변경은 Drag & Drop 으로 가능합니다.',
  NOTIFIER_LIST: '통보자',
  RESET: '초기화',
  DELETE: '삭제',
  SELECT_PLACEHOLDER: '-- 선택 --',
  CONFIRM_DELETE_LINE: '선택한 결재선을 삭제하시겠습니까?',
  LINE_NAME_REQUIRED: '결재선명을 입력해주세요.',
  LINE_NOT_SELECTED: '결재선을 선택해주세요.',
} as const;

// ===== [1.] 품의 목록(aprList) 그리드 =====
/** 행 키 = 품의 Key (approval 조회 P_APR_ID) */
export const APR_LIST_KEY_BINDING = 'APR_ID' as const;
/** 품의 상태 APR_STAT_ID (PKG 목록 커서 값) */
export const APR_STAT = {
  /** 작성중 — 임시저장(P_SDM2050_SAVE_SAMPLE_REQ_APPROVAL) 후 */
  WRITING: 'WRITING',
  /** 결재의뢰 작성(SAVE_CREATE_APPROVAL) 직후 INSERT 값 — 임시저장 전이라 작성중과 같이 취급 */
  TEMP: 'TEMP',
} as const;
/** [2.~] 편집 + 하단 버튼 활성 상태 — 작성중 품의만 (2026-10-02) */
export const EDITABLE_APR_STATS: ReadonlySet<string> = new Set([APR_STAT.WRITING, APR_STAT.TEMP]);
export const CANCEL_APR_STATS: ReadonlySet<string> = new Set([APR_STAT.TEMP]);
/** 신규품의 임시 Key 접두 — 'TEMP' + 32 hex = 36자. 결재의뢰 작성 SP 가 'TEMP%' 면 정식 APR_ID 를 채번한다 */
export const TEMP_APR_ID_PREFIX = 'TEMP' as const;
/** 신규품의 임시 행 상태 TAG 색 (작성중 — 예전 목록 SP 목업 값) */
export const TEMP_APR_STAT_COLOR = 'secondary' as const;
/** 제목 = Link — 클릭 시 해당 품의 상세 조회 (설계서 1.1.1) */
export const APR_LIST_LINK_BINDING = 'APR_TIT_NM' as const;
/** TAG 렌더 메타 ATTRIBUTE1 값 (SDM1010 관례 — CT 'S'+ATTRIBUTE1 'TAG') */
export const TAG_ATTR = 'TAG' as const;
/** TAG 3요소(값/NAME/COLOR)의 커서 실컬럼 매핑 — 상태 컬럼 APR_STAT_ID 의 표시/색 */
export const TAG_SOURCE: Record<string, { name: string; color: string }> = {
  APR_STAT_ID: { name: 'APR_STAT_NM', color: 'APR_STAT_COLOR_TYPE' },
};

// ===== [2. 품의대상](approval data) 그리드 =====
/** 품의요청 선택 체크 — 유일한 편집 컬럼 (설계서 2.1.1 "맨 첫번째 Checked 컬럼만 선택 가능") */
export const TARGET_CHECK_BINDING = 'CNSN_REQ_CHO_YN' as const;
/** 품의여부 — 조회 전용 체크 표시 */
export const TARGET_APPROVAL_BINDING = 'APPROVAL_YN' as const;
/** 행 키 = 관리 No. (결재의뢰 작성 P_DPJT_MGMT_NO 리스트) */
export const TARGET_KEY_BINDING = 'DPJT_MGMT_NO' as const;
/** 품의요청 선택 가능 여부 — 'N' 이면 체크 잠금 (PKG_SDM2050/2060/3010 GET O_CURSOR) */
export const TARGET_AVAIL_BINDING = 'CHECKED_AVAIL_YN' as const;
export const FLAG_ON = 'Y' as const;

// ===== [3. 샘플 요청정보](approval mid — 고정 레이아웃 표 2행) =====
/**
 * 당사/고객 개발단계 드롭다운 원천 — admin 콤보(SCM_ADM_CMBO_SQL_M) ID.
 *   설계서 [UI컬럼] Sample Demand.DEV_SP_CD / CUST_DEV_SP_CD 의 Cell Combo Data Type 값 그대로 (그리드 셀 콤보와 같은 파이프라인).
 *   ⚠ 사내 DB 에 'CustDevSp' 콤보가 있는지 미확인 — 없으면 sdm2050/sql/05 가 lookup SPMS_DEV_SP 로 신규 정의한다.
 */
export const DEMAND_DEV_SP_COMBO_ID = 'CustDevSp' as const;

// ===== 결재자 / 통보자 (approver·notifier 커서 + 팝업 그리드) =====
export const APR_ORD_BINDING = 'APR_ORD' as const;
export const APR_DIVS_BINDING = 'APR_DIVS' as const;
export const USER_ID_BINDING = 'USER_ID' as const;
/** 기안자 행 — SP 가 APR_ORD/APR_DIVS 에 '기안' 리터럴을 내린다 (P_SDM2050_GET_APPROVAL_LINE 1순위). 이동·삭제·구분 편집 불가 */
export const DRAFTER_ORD = '기안' as const;
export const DRAFTER_DIVS = '기안' as const;
/** 기안 행 저장 코드 — PKG 결재선 규약(99 기안 / 90 통보). P_SDM2050_CNF_SAMPLE_REQ_APPROVAL 이 결재선에서 제외 */
export const DRAFTER_DIVS_CODE = '99' as const;
/** 결재자 마지막 행의 순번 표시 (설계서 결재자지정 2.2) */
export const LAST_ORD = '최종' as const;
/**
 * 결재방법(구분) 코드 — 팝업 라디오 + 그리드 콤보 'SpmsAprDivs'(sdm2050/sql/05 lookup SPMS_APR_DIVS).
 *   ⚠ 잠정: PKG 주석의 전자결재 결재구분(0:결재, 6:합의, 10:병렬합의)에 목업 문구(결재/순차합의/병렬합의)를 맞춘 값.
 *   전자결재 SM 확정 코드로 lookup 과 이 표를 함께 바꾼다.
 */
export const APR_DIVS = {
  APPROVAL: '0',
  SEQ_AGREE: '6',
  PAR_AGREE: '10',
} as const;
export const APR_DIVS_OPTIONS: { value: string; label: string }[] = [
  { value: APR_DIVS.APPROVAL, label: '결재' },
  { value: APR_DIVS.SEQ_AGREE, label: '순차합의' },
  { value: APR_DIVS.PAR_AGREE, label: '병렬합의' },
];
/** 통보자 구분 값 — 통보선 저장 P_APR_DIVS (SP 조회 커서는 '통보' 리터럴 — 저장 계약은 코드로 고정, 잠정) */
export const NOTIFIER_DIVS = 'NOTI' as const;
