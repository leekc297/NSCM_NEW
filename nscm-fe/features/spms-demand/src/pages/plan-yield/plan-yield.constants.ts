// SDM2020 화면의 이름표 — 다른 모든 파일이 여기서 import 한다.

// 화면 고유 ID. BE API 경로(/admin/menu/SDM2020/column)와 procedures.d.ts 의 RawProcedureMap 키의 기준.
export const MENU_ID = 'SDM2020' as const;
export type MENU_ID = typeof MENU_ID;

export const MENU_ID2010 = 'SDM2010' as const;
export type MENU_ID2010 = typeof MENU_ID2010;

// SDM2020 계획수율 (샘플 수요 > 샘플제작 요청 > 계획수율 — ROUTE_PATH 'spms-demand/plan-yield').
//   ⭐ 정본 원천 = `Doc/화면설계서_SDM/SDM2020/계획수율_20260828.xlsx`(UI 목업 5시트) +
//     `테이블 명세_v1.0_20260828.xlsx` + 사내 DB PKG_SDM2020 실측 (화면설계서 없음 — AS-IS 부재).
//     정오표 = `Doc/화면분석서/SDM2020_PlanYield_정오표.md`.
//   조회조건(SearchArea) 없음 — 좌측 샘플 현황 Tree(SDM2010 공유)의 빌드 No. 선택이 곧 조회 트리거.
//   구성 = Tree + ProcessFlow(SDM2010 공유) + [1. 샘플 요청 법인] 패널(빌드 헤더 + 공정별 요청법인
//     그리드 + 저장 + 진행률) + [2. 수율/Loss 계획 점검] 그리드(선택 공정 기준 — 확정/Excel).
//   ⚠ tree / process / build 시트 (2026-09-08): SDM2010 과 SP 자체를 공유 — PKG_SDM2010.P_SDM2010_GET_PJT_SAMPLE_TREE /
//     _PROCESS / _BUILD (DB 메타 재배선 = sdm2020/sql/07). PKG_SDM2020 의 동명 SP 3본은 미사용.
//   ⚠ 요청법인 패널: 조회 = plant 시트 SEARCH (P_SDM2020_GET_PJT_YIELD_PLANT — 종전 build 2번째 커서 O_PLANT_CURSOR 를
//     분리, 2026-09-08), 저장 = P_SDM2020_SAVE_PJT_SAMPLE_BUILD (P_OPERATION_ID '^' 전달 시 요청법인 저장 모드).
//     수율/Loss 그리드 (2026-09-04): 조회 = P_SDM2020_GET_PJT_YIELD (SPMS_YIELD_TABLE 템플릿 + DTL LEFT JOIN),
//     확정 = P_SDM2020_SAVE_PJT_YIELD (선택 공정 단위 DELETE 후 INSERT). 선택 공정 키 = 법인+그룹+양음극+공정.

// 서버로 보낼 sheet 이름 — PROC_M/API_ID 시트 토큰 = 이 값 (04_META §[5]/[6])
export enum SHEETS {
  TREE = 'tree',
  PROCESS = 'process',
  BUILD = 'build',
  PLANT = 'plant',
  YIELD = 'yield',
  PIC = 'pic',
  /** [2. 수율/Loss] 하단 첨부 — SEARCH/SAVE/DELETE = PKG_SDM2020 *_YIELD_FILE, DOWNLOAD = PKG_SPL1010 공유 (sdm2020/sql/10) */
  YIELD_FILE = 'yieldFile',
}

// 커서명 (PROC_M 등재 — SDM2010 RESPONSE_SET 용법 동일). 전 시트 단일 커서 'data' (요청법인도 plant 시트 SEARCH — 2026-09-08)
export enum RESPONSE_SET {
  DATA = 'data',
}

// 버튼 BTN_CD (SCM_ADM_MNU_BTN_MPG_M — 04_META §[6]. SEARCH/EXCEL/FILTER/SORT 는 공통 버튼)
export const BTN = {
  /** 샘플 요청 법인 저장 — PKG_SDM2020.P_SDM2020_SAVE_PJT_SAMPLE_BUILD ('^' 벌크 1건 replace-set) */
  SAVE_PLANT: 'SAVEPLANT',
  /** 수율/Loss 계획 확정 — PKG_SDM2020.P_SDM2020_SAVE_PJT_YIELD ('^' 벌크 1건, 선택 공정 replace-set) */
  CONFIRM: 'CONFIRM',
  /** 확정 뒤 생산량 생성 — PKG_SDM2030.P_SDM2030_SAVE_CNF_PROD_QTY (스칼라 단건, 빌드 단위. sdm2020/sql/08) */
  SAVE_QTY: 'SAVEQTY',
  /** 수율/Loss 확정 취소 — PKG_SDM2020.P_SDM2020_CANCEL_PJT_YIELD (스칼라 단건, 선택 구분. sdm2020/sql/09) */
  CANCEL: 'CANCEL',
} as const;

// 본 화면이 담당하는 프로세스 단계 코드 (lookup SPMS_DPJT_BUILD_PROCESS — ProcessFlow 선택 표시)
export const CURRENT_PROCESS = 'PLAN_YIELD' as const;

// MSG 매핑 — 재사용 6 + 신규 3 (채번 = 패키지 _CONTRACT.md §3. MSG01024~01026 — DB 실측 MAX MSG01023)
export const MSG = {
  SAVE_CONFIRM: 'MSG00001', // 저장 confirm
  SAVED: 'MSG00002', // 저장 성공 (toast)
  SAVE_FAIL: 'MSG00003', // 저장 실패
  NO_CHANGES: 'MSG00004', // 수정된 내용 없음 (EVENT 0 허위성공 방지 겸용)
  NO_SELECTION: 'MSG00014', // 선택 항목 없음 (확정 대상 공정 미선택)
  PENDING_SEARCH_CONFIRM: 'MSG00703', // 수정 pending 중 Tree 이동/공정 전환 confirm
  CONFIRM_CONFIRM: 'MSG01024', // 계획수율 확정 confirm (신규)
  CONFIRM_DONE: 'MSG01025', // 계획수율 확정 성공 (toast — 신규)
  CONFIRM_FAIL: 'MSG01026', // 계획수율 확정 실패 (신규)
  // 확정 취소 (2026-10-15) — 미채번
  CANCEL_CONFIRM: 'LBL01164', // 계획수율 확정 취소 confirm
  CANCEL_DONE: 'LBL01166', // 계획수율 확정 취소 성공 (toast)
  CANCEL_FAIL: 'LBL01165', // 계획수율 확정 취소 실패
  // Excel Upload (2026-09-08) — 공통 업로드 모달(DMF0014 FcstUploadModal) 메시지 재사용 + 신규 1
  UPLOAD_HEADER_MISSING: 'MSG00113', // 필수 컬럼 없음 (파일 헤더가 그리드 컬럼과 다름)
  UPLOAD_VALIDATED: 'MSG00659', // 검증 완료 — OK 로 진행 (toast)
  UPLOAD_NOT_VALIDATED: 'MSG00658', // 파일 검증 먼저
  UPLOAD_HAS_ERRORS: 'MSG00657', // 오류 행 있으면 진행 불가
  NO_DATA: 'MSG00152', // 반영할 데이터 없음
  PROCESS_ERROR: 'MSG00618', // 처리 중 오류
  UPLOAD_APPLIED: 'MSG01032', // 엑셀 값을 그리드에 반영 (toast — 신규. DB 등록 필요: 코드 최대 MSG01031 다음)
  MISS_AUTH_CONFIRM: 'MSG01453',
} as const;

// LBL 매핑 — 재사용 6 + 신규 (채번 = _CONTRACT.md §3. LBL01031~ — DB 실측 MAX LBL01030)
export const LBL = {
  DPJT_CODE: 'LBL00873', // D-PJT 코드
  STACK_METHOD: 'LBL01025', // 공법 (목업 '공법' = Stack 공법)
  BUILD_NO: 'LBL01026', // 빌드 차수
  NOTE: 'LBL01027', // 특이사항
  SAVE: 'LBL00395', // 저장
  CONFIRM: 'LBL01034', // 확정 (Confirm — 신규 채번)
  REQUEST_PLANT_TITLE: 'LBL01031', // 1. 샘플 요청 법인 (신규)
  YIELD_TITLE: 'LBL01032', // 수율/Loss 계획 점검 (신규 — 앞에 선택 공정명 결합)
  PROGRESS: 'LBL01033', // 진행률 (신규)
  CELL_TYPE: 'LBL01035', // 셀 타입
  ATTACH_FILE: 'LBL01204', // 첨부파일 (2026-10-30 하단 첨부 라벨 — 결재 화면 [결재의뢰] 첨부 행 라벨 재사용)
  // Excel Upload 모달 (2026-09-08) — 공통 업로드 모달(DMF0014 FcstUploadModal) 라벨 재사용
  EXCEL_UPLOAD: 'LBL00346',
  EXCEL_FILE: 'LBL00759',
  OK: 'LBL00716',
  CANCEL: 'LBL00394',
  UPLOAD_RESULT: 'LBL00754',
  SUCCESS: 'LBL00755',
  ERROR: 'LBL00756',
  TOTAL: 'LBL00757',
  ERROR_DETAIL: 'LBL00758',
} as const;

// SHEET_COLUMNS ATTRIBUTE1 값 — 세로 병합 대상 컬럼 표식 (컬럼명 배열 하드코딩 금지 → 메타 주도)
export const MERGE_ATTR = 'MERGE' as const;

// 요청법인 패널 바인딩 (구분 단위 확인 토글 축 + 수율/Loss 그리드 조회 트리거 — 이 셀 선택만 조회, 행 다른 셀은 무시).
//   구분 = 표시명 — OPERATION_GROUP 코드는 양극/음극이 같은 'E'
export const PLANT_GROUP_BINDING = 'OPERATION_GROUP_NAME' as const;
export const PLANT_CONFIRM_BINDING = 'CONFIRM_FLAG' as const;
// 공정 컬럼 (조회 트리거 아님 — 2026-09-04 사용자 확정: 트리거는 PLANT_GROUP_BINDING 만)
export const PLANT_OPERATION_BINDING = 'OPERATION_NAME' as const;
// 요청법인 컬럼 (FPComboBox — 값 = 법인 코드, 미지정 '')
export const PLANT_ID_BINDING = 'PLANT_ID' as const;
// 소재 컬럼 (FPComboBox SpmsYieldMtrlType — 2026-11-03). 양극(EC)·음극(EA) 행만 편집, 조립은 공법 표시 (sdm2020/sql/13)
//   2026-11-04 편집 판정 = OPERATION_GROUP (MGMT_TYPE 은 소재 코드 컬럼 — sdm2020/sql/15)
export const PLANT_MTRL_BINDING = 'MTRL_TYPE' as const;
export const MTRL_EDITABLE_OPERATION_GROUPS: ReadonlySet<string> = new Set(['EC', 'EA']);

// 수율 그리드 바인딩 (그룹 헤더행·단위·선택 축 — 커서 계약 procedures.d.ts SDM2020.yield)
export const YIELD_IS_GROUP_BINDING = 'IS_GROUP' as const;
export const YIELD_UOM_BINDING = 'UOM' as const;
export const YIELD_CHECK_BINDING = 'CHECKED_FLAG' as const;
export const YIELD_GROUP_FLAG = 'Y' as const;
export const PERCENT_UOM_MARK = '%' as const;
// 인자 컬럼(메타 ATTRIBUTE1='FACTOR') 표시 축 — 목업은 인자 칸이 [Level 3 | Condition] 두 서브셀이다.
//   조건행(LEVEL_4 있음)은 앞 서브셀을 비우고 조건을 들여 쓰고, DOE 행처럼 LEVEL_3 이 상위 헤더행과 다르면 앞 서브셀에 LEVEL_3 을 쓴다.
export const YIELD_FACTOR_BINDING = 'LEVEL_3' as const;
export const YIELD_CONDITION_BINDING = 'LEVEL_4' as const;

// ⭐ 수율 양식 (2026-10-30 — sdm2020/261023_수율 양식_업로드양식 변경.xlsx): 법인 | 버전 | 공정 | 항목 | 단위 | Yield | 비고.
//   행 = lookup SPMS_YIELD_TABLE (공정별 Loss[단위] / 불량[단위]·[%] / 양품[단위]·[%] — sdm2020/sql/11). 컬럼 = admin 메타 (sdm2020/sql/10).
//   버전 = 그리드 전체 1값(세로 한 칸 병합 — 편집하면 전 행에 같은 값) · 필수.
//   Yield = 커서 REQUIRED_YN 'Y' 행 필수 (lookup ATTRIBUTE12 — 양품 [%] 행).
export const YIELD_VER_BINDING = 'YIELD_VER' as const;
export const YIELD_VAL_BINDING = 'YIELD_VAL' as const;
export const YIELD_REF_BINDING = 'BASIC_VAL' as const; // Yield (Ref) — 선택 체크 시 Yield (조정)에 복사
export const YIELD_ITEM_BINDING = 'LEVEL_1' as const;
export const YIELD_OPERATION_NAME_BINDING = 'OPERATION_NAME' as const;
export const YIELD_REQUIRED_BINDING = 'REQUIRED_YN' as const;
// 공정 DOE 행 (2026-11-17) — PKG GET_PJT_YIELD DOE CTE 키 'DOE_' || 관리 No. Yield = 요청수량(조회 전용, 저장 안 됨)
export const YIELD_MGMT_KEY_BINDING = 'YIELD_MGMT_KEY' as const;
export const YIELD_DOE_KEY_PREFIX = 'DOE_' as const;

// [2. 수율/Loss] 첨부 목록 컬럼 메타 시트 — 결재 화면 [결재의뢰] 첨부와 같은 시트명·컬럼 (SDM2020 메뉴로 등록 — sdm2020/sql/10)
export const YIELD_FILE_COLUMN_SHEET = 'Approval File List' as const;
export const YIELD_CONFIRM_BINDING = 'CONFIRM_FLAG' as const;

// [2. 수율/Loss] 첨부 버튼 (yieldFile 시트 — 권한: SEARCH·DOWNLOAD = yield 조회 그룹, SAVE·DELETE = yield 확정 그룹)
export const YIELD_FILE_BTN = {
  SEARCH: 'SEARCH',
  SAVE: 'SAVE',
  DELETE: 'DELETE',
  DOWNLOAD: 'DOWNLOAD',
} as const;

// ⭐ 수율 그리드 행 Position 지시 — 커서 ROW_MERGE / ROW_COLOR (lookup SPMS_YIELD_TABLE ATTRIBUTE14/15).
//   원천 = 데이터 체계 관리_20260831.xlsx "수율 관리 방안 예": 병합 Position '[from, to]' = 그 행을 from~to 컬럼
//   가로 병합, 색상 Position '[from, to, 색]' = 그 구간 배경색. 해석 = utils/plan-yield.position (그리드 적용 =
//   YieldLossGrid). DB 토큰 정리·누락 보완 = sdm2020/sql/05.
export const YIELD_ROW_MERGE_BINDING = 'ROW_MERGE' as const;
export const YIELD_ROW_COLOR_BINDING = 'ROW_COLOR' as const;

// Position 토큰 → 그리드 binding 별칭. 정본은 binding 그대로(토큰이 그리드에 있으면 그것이 우선) — 이 표는
//   모델링·시드 표기(Level 3 / Condition / Checked / NOTE / 비고)를 잇는 다리. 키·후보 모두 normalizePositionToken
//   형식(대문자·'_'). 후보는 앞에서부터 그리드에 있는 첫 컬럼.
export const POSITION_TOKEN_ALIASES: Readonly<Record<string, readonly string[]>> = {
  LEVEL_3: ['FACTOR_LABEL'], // 인자 — 화면 인자 컬럼은 조건행에 LEVEL_4 를 보여주는 FACTOR_LABEL 에 바인딩될 수 있다
  CONDITION: ['LEVEL_4'],
  CHECKED: ['CHECKED_FLAG'],
  NOTE: ['ADD_INFO_1'], // 시드 초기 표기 — 비고 (조정사유). 커서 NOTE(참고 — 불량 유형)와 다른 컬럼이라 sql/05 로 정정
  비고: ['ADD_INFO_1'],
};

// 색상 Position 한글 색 이름 → hex (모델링 표기 회색/진회색. 시드는 hex 로 들어온다)
export const POSITION_COLOR_ALIASES: Readonly<Record<string, string>> = {
  회색: '#DDDDDD',
  진회색: '#B2B2B2',
};
