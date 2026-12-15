// SDM2050 화면의 이름표 — 화면 고유값만 둔다. 품의 공용 이름표(시트 토큰·컬럼 메타 시트·버튼·바인딩·공용 MSG/LBL/TEXT)는
//   components/sample-approval/sampleApproval.constants (SDM2060 제작 품의와 공유).
import {
  APPROVAL_MSG,
  APPROVAL_LBL,
} from '../../components/sample-approval/sampleApproval.constants';

// 화면 고유 ID. BE API 경로(/admin/menu/SDM2050/column)와 procedures.d.ts 의 RawProcedureMap 키의 기준.
export const MENU_ID = 'SDM2050' as const;
export type MENU_ID = typeof MENU_ID;

// SDM2050 Sample Req. Approval (샘플 수요 > 샘플제작 요청 > 요청 품의 — ROUTE_PATH 'spms-demand/sample-req-approval').
//   ⭐ 정본 원천 = `sdm2050/SDM2050_SampleReqApproval_화면설계서_20260921.xlsx` + 사내 DB `sdm2050/SDM2050_PKG.txt`.
//   조회조건(SearchArea) 없음 — 좌측 샘플 현황 Tree(SDM2010 공유)의 빌드 No. 선택이 조회 트리거.
//   구성 = Tree + ProcessFlow(공유) + 우측 세로 스크롤 1개에
//     [1. 요청품의 목록](제목 링크 → 품의 상세 조회, [신규품의 작성])
//     [2. 품의대상](첫 체크 컬럼만 편집 — 나머지 조회 전용)
//     [3. 샘플 요청정보](고정 레이아웃 표 2행 — 당사/고객 개발단계 = admin 콤보 'CustDevSp' 드롭다운, 기타사항 서술형)
//     [4. 결재의뢰]([결재의뢰 작성] → 제목/내용/결재자·통보자 정보) + 하단 [결재자지정][통보자지정][취소][임시저장][결재요청]
//   팝업 = 결재자 지정 / 통보자 지정 (조직도·사용자 목록은 SDM1010 POPUP_ORG/POPUP_USER 시트 재사용 — UserSearchPopup 과 동일 원칙).
//   ⭐ [1.]~[4.] 컴포넌트·팝업·store·저장 호출은 components/sample-approval 공용 (SDM2060 과 공유).
//   ⚠ tree / process 시트: SDM2010/2020/2030/2040 과 SP 공유 — PKG_SDM2010.P_SDM2010_GET_PJT_SAMPLE_TREE / _PROCESS.
//   ⚠ 빌드 헤더(build 시트)는 이 화면에 없다 — 권한(DPJT_AUTH_TYPE)은 aprList / approval 커서가 직접 내린다.

// 본 화면이 담당하는 프로세스 단계 코드 (lookup SPMS_DPJT_BUILD_PROCESS — ProcessFlow 선택 표시)
//   ⚠ 설계서·PKG 에 단계 코드가 없어 잠정값 — DB lookup SEGMENT1 실측 후 이 값과 sdm2050/sql/99 를 함께 맞출 것.
export const CURRENT_PROCESS = 'REQ_APPROV' as const;

// MSG 매핑 — 공용(APPROVAL_MSG) + 이 화면 전용
export const MSG = {
  ...APPROVAL_MSG,
  WRITING_APPROVAL_EXISTS: 'MSG01454', // ⚠ 채번 필요 — 작성중 품의 있을 때 [신규품의 작성] 차단
} as const;

// ⚠ i18n 미채번 문구 — 임의 채번 금지 관행상 리터럴로 둔다 (UserSearchPopup '사용자 조회' 전례).
//   사용자가 LBL/MSG 를 채번하면 이 표만 t(ID, '_문구') 로 바꾼다. (공용 컴포넌트 문구는 APPROVAL_TEXT)
export const TEXT = {
  APR_LIST_TITLE: '1. 요청품의 목록',
  TARGET_TITLE: '2. 품의대상',
  DEMAND_TITLE: '3. 샘플 요청정보',
  REQ_TITLE: '4. 결재의뢰',
  NEW_APPROVAL: '신규품의 작성',
  CREATE_APPROVAL: '결재의뢰 작성',
  ASSIGN_APPROVER: '결재자지정',
  ASSIGN_NOTIFIER: '통보자지정',
  TEMP_SAVE: '임시저장',
  REQUEST_APPROVAL: '결재요청',
} as const;

export const LBL = {
  ...APPROVAL_LBL,
  APR_LIST_TITLE: 'LBL01181', // '1. 요청품의 목록'
  TARGET_TITLE: 'LBL01169', // '2. 품의대상'
  DEMAND_TITLE: 'LBL01170', // '3. 샘플 요청정보'
  REQ_TITLE: 'LBL01175', // '4. 결재의뢰'
  NEW_APPROVAL: 'LBL01176', //  '신규품의 작성'
  CREATE_APPROVAL: 'LBL01177', //  '결재의뢰 작성'
  SAVE_INPUT: 'LBL01230', // ⚠ 채번 필요 — '입력정보저장'
  ASSIGN_APPROVER: 'LBL01179', // '결재자지정'
  ASSIGN_NOTIFIER: 'LBL01173', //  '통보자지정'
  TEMP_SAVE: 'LBL01180', //  '임시저장'
  REQUEST_APPROVAL: 'LBL01178', //  '결재요청'
} as const;
