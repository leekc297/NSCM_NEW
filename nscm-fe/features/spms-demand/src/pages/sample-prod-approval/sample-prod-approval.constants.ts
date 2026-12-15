// SDM2060 화면의 이름표 — 화면 고유값만 둔다. 품의 공용 이름표(시트 토큰·컬럼 메타 시트·버튼·바인딩·공용 MSG/LBL)는
//   components/sample-approval/sampleApproval.constants (SDM2050 요청 품의와 공유).
import {
  APPROVAL_COLUMN_SHEET,
  APPROVAL_LBL,
  APPROVAL_MSG,
} from '../../components/sample-approval/sampleApproval.constants';

// 화면 고유 ID. BE API 경로(/admin/menu/SDM2060/column)와 procedures.d.ts 의 RawProcedureMap 키의 기준.
export const MENU_ID = 'SDM2060' as const;
export type MENU_ID = typeof MENU_ID;
// SDM2060 Sample Prod. Approval (샘플 수요 > 샘플제작 요청 > 제작 품의 — ROUTE_PATH 'spms-demand/sample-prod-approval').
//   ⭐ 정본 원천 = `sdm2060/SDM2060_SampleProdApproval_화면설계서_20261014.xlsx` + 사내 DB `sdm2060/SDM2060_PKG.txt`
//     (PKG_SDM2060 — 2026-10-14 KTJ 작성분. 실동작 SP 는 목록/상세 조회 + 결재의뢰 작성 3본뿐, 나머지는 주석 —
//      설계서 프로시저 표대로 임시저장·결재요청·취소·결재선/통보선은 PKG_SDM2050 SP 를 쓴다).
//   조회조건(SearchArea) 없음 — 좌측 샘플 현황 Tree(SDM2010 공유)의 빌드 No. 선택이 조회 트리거.
//   구성 = Tree + ProcessFlow(공유) + 우측 세로 스크롤 1개에
//     [1. 제작품의 목록] [2. 품의대상] [3. 샘플 요청정보] — SDM2050 과 같은 공용 컴포넌트
//     [4. 샘플 제작 정보] 상단 = 체크한 관리 No. 의 고객 평가 예정 항목·처리 유형·처리 예정일·관리자 편집 그리드('Sample Prod.')
//                       하단 = 공정(양극/음극/PKG/모듈/팩) × 법인/라인/생산요청일 고정표 (approval mid2 — 라벨도 커서 값)
//     [5. 샘플 규격 정보] 조회 그리드('Sample Spec.' — approval mid3)
//     [6. 결재의뢰] 공용 + 하단 [결재자지정][통보자지정][취소][임시저장][결재요청]
//   팝업 = 결재자 지정 / 통보자 지정 (공용) + [4.] 관리자 담당자 = 공용 UserSearchPopup.

// 본 화면이 담당하는 프로세스 단계 코드 (lookup SPMS_DPJT_BUILD_PROCESS — ProcessFlow 선택 표시)
//   ⚠ 설계서·PKG 에 단계 코드가 없어 잠정값 — DB lookup SEGMENT1 실측 후 이 값과 sdm2060/sql/99 를 함께 맞출 것.
export const CURRENT_PROCESS = 'PROD_APPROV' as const;

// admin 컬럼 메타 시트명 — 공용 5종 + 이 화면 전용 2종 (설계서 [UI컬럼 및 Measure정의] "Sheet Name")
export const COLUMN_SHEET = {
  ...APPROVAL_COLUMN_SHEET,
  /** [4. 샘플 제작 정보] 상단 편집 그리드 */
  SAMPLE_PROD: 'Sample Prod.',
  /** [5. 샘플 규격 정보] 조회 그리드 */
  SAMPLE_SPEC: 'Sample Spec.',
} as const;

// MSG 매핑 — 공용(APPROVAL_MSG) + 이 화면 전용
export const MSG = {
  ...APPROVAL_MSG,
  WRITING_APPROVAL_EXISTS: 'MSG01464', //작성중 제작품의 있을 때 [신규품의 작성] 차단
  CUST_EVAL_ITEM_COMMA: 'MSG01463', //고객 평가 예정 항목에 ',' (SP ',' split 과 충돌)
} as const;

// LBL 매핑 — 공용(APPROVAL_LBL) + 이 화면 전용 (미채번은 'LBL_TBD_*' 플레이스홀더 — fallback 문구가 그대로 보인다)
export const LBL = {
  ...APPROVAL_LBL,
  APR_LIST_TITLE: 'LBL01168', // '1. 제작품의 목록'
  TARGET_TITLE: 'LBL01169', // '2. 품의대상'
  DEMAND_TITLE: 'LBL01170', // '3. 샘플 요청정보'
  PROD_TITLE: 'LBL01174', // '4. 샘플 제작 정보'
  SPEC_TITLE: 'LBL01172', // '5. 샘플 규격 정보'
  REQ_TITLE: 'LBL01175', // '6. 결재의뢰'
  NEW_APPROVAL: 'LBL01176', //  '신규품의 작성'
  CREATE_APPROVAL: 'LBL01177', //  '결재의뢰 작성'
  SAVE_INPUT: 'LBL01230', // ⚠ 채번 필요 — '입력정보저장' (SDM2050 과 같은 플레이스홀더)
  ASSIGN_APPROVER: 'LBL01179', // '결재자지정'
  ASSIGN_NOTIFIER: 'LBL01173', //  '통보자지정'
  TEMP_SAVE: 'LBL01180', //  '임시저장'
  REQUEST_APPROVAL: 'LBL01178', //  '결재요청'
} as const;

// ===== [4. 샘플 제작 정보] 상단 그리드 (approval data 행의 편집 컬럼 — 결재의뢰 작성 SP IN 원천) =====
/** 고객 평가 예정 항목 — 직접 입력 (P_CUST_EVAL_ITEM) */
export const PROD_CUST_EVAL_BINDING = 'CUST_EVAL_ITEM' as const;
/** 처리 유형 — 셀 콤보 'SampleProcessType' (P_SAMPLE_PROCESS_TYPE) */
export const PROD_PROCESS_TYPE_BINDING = 'SAMPLE_PROCESS_TYPE' as const;
/** 처리 예정일 — FPDate (P_PROCESS_PLAN_DATE, 'YYYY-MM-DD') */
export const PROD_PLAN_DATE_BINDING = 'PROCESS_PLAN_DATE' as const;
/** 관리자 담당자 ID (P_PIC_USER_ID) — 셀은 이름(PROD_PIC_NAME_BINDING)을 보여주고 사용자 검색 팝업으로 바꾼다 */
export const PROD_PIC_ID_BINDING = 'PRD_PIC_USER_ID' as const;
/** 관리자 담당자 이름 — FPModal 셀 (클릭 = UserSearchPopup) */
export const PROD_PIC_NAME_BINDING = 'PRD_PIC_USER_NAME' as const;
export const PROD_PIC_DEPT_ID_BINDING = 'PRD_PIC_DEPT_ID' as const;
export const PROD_PIC_DEPT_NAME_BINDING = 'PRD_PIC_DEPT_NAME' as const;
/** 결재의뢰 작성 SP 로 가는 편집 컬럼 — 서버 값과 비교해 수정 pending 판정 */
export const PROD_EDIT_BINDINGS = [
  PROD_CUST_EVAL_BINDING,
  PROD_PROCESS_TYPE_BINDING,
  PROD_PLAN_DATE_BINDING,
  PROD_PIC_ID_BINDING,
] as const;

// ===== [4. 샘플 제작 정보] 하단 공정표 (approval mid2 — 커서 1행을 4행 × 6칸 표로 편다) =====
/** 표 행 = [라벨 컬럼, 양극, 음극, PKG, 모듈, 팩] — 라벨(공정/법인/라인/생산요청일)과 공정명도 커서 값이다 */
export const PROD_OPERATION_TABLE: readonly (readonly string[])[] = [
  ['OP_NAME', 'OP_CA', 'OP_AN', 'OP_PK', 'OP_MD', 'OP_PA'],
  ['PLANT_NM', 'CA_PLANT_ID', 'AN_PLANT_ID', 'PK_PLANT_ID', 'MD_PLANT_ID', 'PA_PLANT_ID'],
  ['LINE_NM', 'CA_LINE_ID', 'AN_LINE_ID', 'PK_LINE_ID', 'MD_LINE_ID', 'PA_LINE_ID'],
  ['P_DATE_NM', 'CA_PROD_DATE', 'AN_PROD_DATE', 'PK_PROD_DATE', 'MD_PROD_DATE', 'PA_PROD_DATE'],
];
/** 생산요청일 행 — DATE 원형(양/음극) 또는 'YYYY.MM.DD'/'-' 문자열(PKG/모듈/팩)이 섞여 온다 → 표시 변환 */
export const PROD_OPERATION_DATE_ROW = 3 as const;
