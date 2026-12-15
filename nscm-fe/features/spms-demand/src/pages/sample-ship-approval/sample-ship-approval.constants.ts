// SDM3010 화면의 이름표 — 화면 고유값만 둔다. 품의 공용 이름표(시트 토큰·컬럼 메타 시트·버튼·바인딩·공용 MSG/LBL)는
//   components/sample-approval/sampleApproval.constants (SDM2050 요청 품의 / SDM2060 제작 품의와 공유).
import {
  APPROVAL_COLUMN_SHEET,
  APPROVAL_LBL,
  APPROVAL_MSG,
  type SampleApprovalMenuId,
} from '../../components/sample-approval/sampleApproval.constants';

// 화면 고유 ID. BE API 경로(/admin/menu/SDM3010/column)와 procedures.d.ts 의 RawProcedureMap 키의 기준.
export const MENU_ID = 'SDM3010' as const;
export type MENU_ID = typeof MENU_ID;
export const MENU_ID2050 = 'SDM2050' as const;
export type MENU_ID2050 = typeof MENU_ID2050;

// ponytail: 공용 모듈(store 팩토리·팝업·SAVE/REQUEST/CANCEL api)의 menuId 타입 SampleApprovalMenuId 는 'SDM2050' | 'SDM2060' 뿐이라
//   기존 공용 파일 무수정 방침(2026-10-26)으로 여기서 한 번만 캐스팅한다. 런타임은 URL·쿼리 키 문자열로만 쓰여 'SDM3010' 그대로 간다.
//   공용 타입에 'SDM3010' 이 추가되면 이 상수를 지우고 MENU_ID 를 직접 넘긴다.
export const APPROVAL_MENU_ID = MENU_ID as unknown as SampleApprovalMenuId;

// SDM3010 Sample Ship. Approval (샘플 수요 > 출하 품의 > 출하 품의 — ROUTE_PATH 'spms-demand/sample-ship-approval').
//   ⭐ 정본 원천 = `sdm3010/SDM3010_SampleShipApproval_화면설계서_20261024.xlsx` + 사내 DB `sdm3010/SDM3010_PKG.txt`
//     (PKG_SDM3010 — 2026-10-23 KTJ. 실동작 SP = 목록/상세 조회 + 결재의뢰 작성 3본 —
//      설계서 프로시저 표대로 임시저장·결재요청·취소·결재선/통보선은 PKG_SDM2050 SP 를 공용으로 쓴다).
//   조회조건(SearchArea) 없음 — 좌측 샘플 현황 Tree(SDM2010 공유)의 빌드 No. 선택이 조회 트리거.
//   구성 = Tree + ProcessFlow(공유) + 우측 세로 스크롤 1개에
//     [1. 출하품의 목록] [2. 품의대상] — SDM2050/2060 과 같은 공용 컴포넌트
//     [3. 샘플 요청정보] 상단 고정표 1행 = 프로젝트 정보(조회) / 하단 = 체크한 관리 No. 별 출하 정보 편집 그리드('Sample Ship.')
//                       (출하품의_20261027.xlsx [변경] 시트 — 수량·포장방법·운송방법·출하처(목적지/수신인)·출하일정(ETD/ETA)·유/무상·비고)
//     [4. 출하 평가 결과] 고정표 3행 — 출하 평가 결과·사전 테스트 계획서·Check List·기타(Issue) 각각 내용 + 첨부파일(CLOB), 샘플 검사 결과 PASS/FAIL
//     [5. 결재의뢰] 공용 + 하단 [결재자지정][통보자지정][취소][임시저장][결재요청]
//   팝업 = 결재자 지정 / 통보자 지정 (공용).

// 본 화면이 담당하는 프로세스 단계 코드 (lookup SPMS_DPJT_BUILD_PROCESS — ProcessFlow 선택 표시)
//   ⚠ 설계서·PKG 에 단계 코드가 없어 잠정값 (설계서 목업 ProcessFlow 에도 출하품의 단계가 없다) —
//     DB lookup SEGMENT1 실측 후 이 값과 sdm3010/sql/99 를 함께 맞출 것. 없는 코드면 선택 표시만 안 된다.
export const CURRENT_PROCESS = 'SHIP_APPROVAL' as const;

// 첨부파일 다운로드 시트 — PKG_SPL1010.P_SPL1010_GET_ATCH_FILE 공유 (sdm3010/sql/01 배선, PROC_M 은 spl1010/sql/02 등재분)
export const ATCH_FILE_SHEET = 'atchFile' as const;
export const ATCH_FILE_DOWNLOAD_BTN = 'DOWNLOAD' as const;
// [4.] 저장된 첨부 삭제 — PKG_SDM3010.P_SDM3010_DELETE_ATCH_FILE (sdm3010/sql/07 배선, 2026-11-02)
export const ATCH_FILE_DELETE_BTN = 'DELETE' as const;

// admin 컬럼 메타 시트명 — 공용 5종 + 이 화면 전용 1종 (sdm3010/sql/03)
export const COLUMN_SHEET = {
  ...APPROVAL_COLUMN_SHEET,
  /** [3. 샘플 요청정보] 하단 출하 정보 편집 그리드 */
  SAMPLE_SHIP: 'Sample Ship.',
} as const;

// ===== [3. 샘플 요청정보] 하단 그리드 (approval data 행의 편집 컬럼 — 결재의뢰 작성 SP IN 원천) =====
//   콤보 3종(SpmsPackType / SpmsTransType / SpmsPaidType)은 메타 CELL_COMBO_DATA_TYPE 이 들고 있다 (sdm3010/sql/03·05).
//   key = 결재의뢰 작성 IN 이름(PROC_M COL_NM, sdm3010/sql/02) / binding = 품의대상 커서 컬럼. 배열 순서 = SP 파라미터 순서.
export const SHIP_EDIT_COLUMNS = [
  { key: 'shipQty', binding: 'SHIP_QTY' }, // 수량 (기본 = 요청수량 — SP NVL)
  { key: 'packType', binding: 'PACK_TYPE' }, // 포장방법 — 콤보
  { key: 'transType', binding: 'TRANS_TYPE' }, // 운송방법 — 콤보
  { key: 'shipSite', binding: 'SHIP_SITE' }, // 출하처 > 목적지 — 직접 입력
  { key: 'shipRcvUser', binding: 'SHIP_RCV_USER' }, // 출하처 > 수신인 — 직접 입력
  { key: 'etd', binding: 'ETD' }, // 출하일정 > ETD — FPDate
  { key: 'eta', binding: 'ETA' }, // 출하일정 > ETA — FPDate
  { key: 'paidType', binding: 'PAID_TYPE' }, // 유/무상 — 콤보
  { key: 'note', binding: 'NOTE' }, // 비고 — 직접 입력
] as const;
export type ShipEditKey = (typeof SHIP_EDIT_COLUMNS)[number]['key'];
/** 날짜 편집 컬럼 — SP 전달·비교 때 'YYYY-MM-DD' 로 맞춘다 */
export const SHIP_DATE_BINDINGS: ReadonlySet<string> = new Set(['ETD', 'ETA']);

// [4.] 첨부 칸 4개 — key = 내용 초안 키 = 결재의뢰 작성 IN 이름 접두 (key / keyANm / keyAtch — sdm3010/sql/02 PROC_M COL_NM)
//   textCol / fileIdCol / fileNmCol = approval mid 커서 컬럼 (ATCH_FILE_NM_0n = 첨부 원본 파일명 ATCH_FILE_SAVE_NM)
//   slotNo = 첨부 삭제 SP IN P_ATCH_SLOT (ABD.ATCH_FILE_ID_0n 의 n)
export const ATTACH_SLOTS = [
  {
    key: 'shipEvalResult',
    textCol: 'SHIP_EVAL_RESULT',
    fileIdCol: 'ATCH_FILE_ID_01',
    fileNmCol: 'ATCH_FILE_NM_01',
    slotNo: '01',
  },
  {
    key: 'preTestPlan',
    textCol: 'PRE_TEST_PLAN',
    fileIdCol: 'ATCH_FILE_ID_02',
    fileNmCol: 'ATCH_FILE_NM_02',
    slotNo: '02',
  },
  {
    key: 'checkList',
    textCol: 'CHECK_LIST',
    fileIdCol: 'ATCH_FILE_ID_03',
    fileNmCol: 'ATCH_FILE_NM_03',
    slotNo: '03',
  },
  {
    key: 'etcMemo',
    textCol: 'ETC_MEMO',
    fileIdCol: 'ATCH_FILE_ID_04',
    fileNmCol: 'ATCH_FILE_NM_04',
    slotNo: '04',
  },
] as const;
export type AttachSlotKey = (typeof ATTACH_SLOTS)[number]['key'];

// MSG 매핑 — 공용(APPROVAL_MSG) + 이 화면 전용
export const MSG = {
  ...APPROVAL_MSG,
  WRITING_APPROVAL_EXISTS: 'MSG01477', // 작성중 출하품의 있을 때 [신규품의 작성] 차단
  SHIP_TEXT_CARET: 'MSG01478', // [3.] 목적지·수신인·비고에 '^' (SP '^' split 과 충돌)
  FILE_TOO_LARGE: 'MSG01085', // 첨부 파일 용량 크기가 한도{0}를 초과하였습니다. (SPL1010 재사용)
  DOWNLOAD_FAIL: 'MSG01455', // 첨부파일 다운로드 실패 (SPL1010 재사용)
} as const;

// LBL 매핑 — 공용(APPROVAL_LBL) + 이 화면 전용 (미채번은 'LBL_TBD_*' 플레이스홀더 — fallback 문구가 그대로 보인다)
//   필수 표시 '*' 는 문구에 넣지 않는다 (화면 마크업 — ShipEvalForm). [4.] 영역 제목과 행 라벨 '출하 평가 결과' 는 같은 ID.
export const LBL = {
  ...APPROVAL_LBL,
  APR_LIST_TITLE: 'LBL01222', // '출하품의 목록'
  TARGET_TITLE: 'LBL01169', // '품의대상'
  DEMAND_TITLE: 'LBL01170', // '샘플 요청정보'
  REQ_TITLE: 'LBL01175', // '결재의뢰'
  NEW_APPROVAL: 'LBL01176', // '신규품의 작성'
  CREATE_APPROVAL: 'LBL01177', // '결재의뢰 작성'
  SAVE_INPUT: 'LBL01230', // '입력정보저장' (SDM2050 과 같은 플레이스홀더)
  ASSIGN_APPROVER: 'LBL01179', // '결재자지정'
  ASSIGN_NOTIFIER: 'LBL01173', // '통보자지정'
  TEMP_SAVE: 'LBL01180', // '임시저장'
  REQUEST_APPROVAL: 'LBL01178', // '결재요청'
  SHIP_EVAL_RESULT: 'LBL01223', // '출하 평가 결과' ([4.] 영역 제목 겸 행 라벨)
  PRE_TEST_PLAN: 'LBL01229', // '사전 테스트 계획서'
  CHECK_LIST: 'LBL01224', // 'Check List'
  SAMPLE_TEST_FLAG: 'LBL01225', // '샘플 검사 결과 여부'
  TEST_PASS: 'LBL01226', // 'PASS' (샘플 검사 결과 칩)
  TEST_FAIL: 'LBL01227', // 'FAIL' (샘플 검사 결과 칩)
  ETC_MEMO: 'LBL01228', // '기타 (Issue 등)'
  ATTACH_FILE: 'LBL01204', // '첨부파일' (클립 버튼 툴팁)
} as const;

// [4.] 샘플 검사 결과 여부 Choice Chip — value = 저장 코드(P_SAMPLE_TEST_FLAG), label = 칩 문구 LBL ID
//   ⚠ 잠정: 설계서·PKG 에 코드 정의가 없어 목업 칩 문구를 코드로 쓴다. 코드가 정해지면 value 만 바꾼다.
export const SAMPLE_TEST_FLAG_OPTIONS = [
  { value: 'PASS', label: LBL.TEST_PASS, fallback: '_PASS' },
  { value: 'FAIL', label: LBL.TEST_FAIL, fallback: '_FAIL' },
] as const;
